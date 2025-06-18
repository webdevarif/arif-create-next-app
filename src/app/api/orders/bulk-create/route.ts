import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { processOrderAttribution } from "@/lib/order-attribution";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const apiKey = request.headers.get("X-API-Key");
    const session = await auth();

    let store: any = null;
    let userId: number;

    // Authentication: Either session-based or API key-based
    if (apiKey) {
      // API key authentication
      store = await db.stores.findFirst({
        where: {
          api_key: apiKey,
          is_active: true
        },
        include: {
          User: {
            select: {
              id: true
            }
          }
        }
      });

      if (!store) {
        return NextResponse.json(
          { success: false, message: "Invalid API key or store inactive" },
          { status: 401 }
        );
      }

      userId = store.User.id;
    } else if (session?.user) {
      // Session-based authentication
      userId = parseInt(session.user.id);
      
      // For bulk create, we need to verify that all orders belong to stores owned by the user
      // This will be checked during order creation
    } else {
      return NextResponse.json(
        { success: false, message: "Authentication required" },
        { status: 401 }
      );
    }

    if (!Array.isArray(body.orders)) {
      return NextResponse.json(
        { success: false, message: "Request body must have an 'orders' array" },
        { status: 400 }
      );
    }

    const results = await Promise.all(
      body.orders.map(async (order: any) => {
        try {
          // For session-based auth, verify store ownership
          if (!apiKey && session?.user) {
            const userStore = await db.stores.findFirst({
              where: {
                id: parseInt(order.store_id),
                owner_id: userId,
                is_active: true
              }
            });

            if (!userStore) {
              return { 
                success: false, 
                error: "Store not found or access denied", 
                order_id: order.order_id 
              };
            }
          }

          // Check if order already exists
          const existingOrder = await db.orders.findUnique({
            where: {
              order_id: order.order_id
            },
            include: {
              stores: {
                select: {
                  name: true,
                  url: true
                }
              }
            }
          });

          if (existingOrder) {
            return {
              success: false,
              message: "Order ID already exists",
              existing_order: {
                id: existingOrder.id,
                order_id: existingOrder.order_id,
                order_status: existingOrder.order_status,
                customer_name: existingOrder.customer_name,
                total_price: existingOrder.total_price,
                created_at: existingOrder.created_at,
                store: existingOrder.stores
              },
              order_id: order.order_id
            };
          }

          // Process order attribution (WooCommerce-style)
          const attributionData = {
            utm_source: order.utm_source,
            utm_medium: order.utm_medium,
            utm_campaign: order.utm_campaign,
            utm_term: order.utm_term,
            utm_content: order.utm_content,
            referrer: order.referrer || request.headers.get('referer') || undefined,
            user_agent: order.user_agent || request.headers.get('user-agent') || undefined,
            ip_address: order.ip_address,
          };

          const processedAttribution = processOrderAttribution(attributionData, request);

          const created = await db.orders.create({
            data: {
              order_id: order.order_id,
              invoice_id: order.invoice_id,
              order_date: new Date(order.order_date),
              order_status: order.order_status,
              steadfast_status: order.steadfast_status,
              pathao_status: order.pathao_status,
              origin: processedAttribution.origin,
              device_type: processedAttribution.device_type,
              browser: processedAttribution.browser,
              os: processedAttribution.os,
              ip_address: processedAttribution.ip_address,
              user_agent: processedAttribution.user_agent,
              referrer: processedAttribution.referrer,
              utm_source: processedAttribution.utm_source,
              utm_medium: processedAttribution.utm_medium,
              utm_campaign: processedAttribution.utm_campaign,
              utm_term: processedAttribution.utm_term,
              utm_content: processedAttribution.utm_content,
              customer_id: order.customer_id,
              customer_name: order.customer_name,
              customer_email: order.customer_email,
              customer_phone: order.customer_phone,
              billing_first_name: order.billing_first_name,
              billing_last_name: order.billing_last_name,
              billing_company: order.billing_company,
              billing_address: order.billing_address,
              billing_city: order.billing_city,
              billing_state: order.billing_state,
              billing_postcode: order.billing_postcode,
              billing_country: order.billing_country,
              billing_email: order.billing_email,
              billing_phone: order.billing_phone,
              shipping_first_name: order.shipping_first_name,
              shipping_last_name: order.shipping_last_name,
              shipping_company: order.shipping_company,
              shipping_address_1: order.shipping_address_1,
              shipping_address_2: order.shipping_address_2,
              shipping_city: order.shipping_city,
              shipping_state: order.shipping_state,
              shipping_postcode: order.shipping_postcode,
              shipping_country: order.shipping_country,
              order_items: order.order_items,
              payment_method: order.payment_method,
              payment_method_title: order.payment_method_title,
              transaction_id: order.transaction_id,
              payment_status: order.payment_status,
              shipping_method: order.shipping_method,
              shipping_total: order.shipping_total,
              subtotal: order.subtotal,
              total_price: order.total_price,
              tax_total: order.tax_total,
              discount_total: order.discount_total,
              coupon_codes: order.coupon_codes,
              order_notes: order.order_notes,
              customer_note: order.customer_note,
              meta_data: order.meta_data,
              store_id: apiKey && store ? store.id : parseInt(order.store_id),
            },
          });
          return { success: true, data: created };
        } catch (error) {
          // Handle Prisma unique constraint error specifically
          if (error instanceof Error && error.message.includes('Unique constraint failed on the constraint: `orders_order_id_key`')) {
            try {
              const existingOrder = await db.orders.findUnique({
                where: {
                  order_id: order.order_id
                },
                include: {
                  stores: {
                    select: {
                      name: true,
                      url: true
                    }
                  }
                }
              });

              if (existingOrder) {
                return {
                  success: false,
                  message: "Order ID already exists",
                  existing_order: {
                    id: existingOrder.id,
                    order_id: existingOrder.order_id,
                    order_status: existingOrder.order_status,
                    customer_name: existingOrder.customer_name,
                    total_price: existingOrder.total_price,
                    created_at: existingOrder.created_at,
                    store: existingOrder.stores
                  },
                  order_id: order.order_id
                };
              }
            } catch (fetchError) {
              console.error("Error fetching existing order:", fetchError);
            }
          }
          
          return { 
            success: false, 
            error: error instanceof Error ? error.message : "Unknown error", 
            order_id: order.order_id 
          };
        }
      })
    );

    const successful = results.filter(r => r.success);
    const failed = results.filter(r => !r.success);

    return NextResponse.json({
      success: true,
      summary: {
        total: results.length,
        successful: successful.length,
        failed: failed.length
      },
      results: results
    });
  } catch (error) {
    console.error("Error in bulk order creation:", error);
    return NextResponse.json(
      { success: false, message: "Failed to process bulk order creation" },
      { status: 500 }
    );
  }
} 
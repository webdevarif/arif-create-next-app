// api/orders/create
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { processOrderAttribution } from "@/lib/order-attribution";

export async function POST(request: Request) {
  let body: any;
  
  try {
    try {
      body = await request.json();
      console.log("Received body:", body);
    } catch (error) {
      return NextResponse.json(
        { success: false, message: "Invalid JSON in request body" },
        { status: 400 }
      );
    }

    const apiKey = request.headers.get("X-API-Key");
    const session = await auth();

    let store;
    let userId;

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
      
      // If store_id is provided, verify it belongs to the user
      if (body.store_id) {
        store = await db.stores.findFirst({
          where: {
            id: parseInt(body.store_id),
            owner_id: userId,
            is_active: true
          }
        });

        if (!store) {
          return NextResponse.json(
            { success: false, message: "Store not found or access denied" },
            { status: 403 }
          );
        }
      } else {
        return NextResponse.json(
          { success: false, message: "store_id is required for session-based authentication" },
          { status: 400 }
        );
      }
    } else {
      return NextResponse.json(
        { success: false, message: "Authentication required" },
        { status: 401 }
      );
    }

    // Validate required fields
    console.log("Validating fields:", {
      order_id: body.order_id,
      billing_address: body.billing_address,
      billing_city: body.billing_city,
      billing_phone: body.billing_phone,
      total_price: body.total_price
    });
    
    if (!body.order_id || !body.billing_address || !body.billing_city || !body.billing_phone || !body.total_price) {
      return NextResponse.json(
        { success: false, message: "Missing required fields: order_id, billing_address, billing_city, billing_phone, total_price" },
        { status: 400 }
      );
    }

    // Validate numeric fields
    const totalPrice = parseFloat(body.total_price);
    if (isNaN(totalPrice) || totalPrice <= 0) {
      return NextResponse.json(
        { success: false, message: "Invalid total_price: must be a positive number" },
        { status: 400 }
      );
    }

    // Check if order_id already exists
    const existingOrder = await db.orders.findUnique({
      where: {
        order_id: body.order_id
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
      return NextResponse.json({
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
        }
      }, { status: 409 });
    }

    // Process order attribution (WooCommerce-style)
    const attributionData = {
      utm_source: body.utm_source,
      utm_medium: body.utm_medium,
      utm_campaign: body.utm_campaign,
      utm_term: body.utm_term,
      utm_content: body.utm_content,
      referrer: body.referrer || request.headers.get('referer') || undefined,
      user_agent: body.user_agent || request.headers.get('user-agent') || undefined,
      ip_address: body.ip_address,
    };

    const processedAttribution = processOrderAttribution(attributionData, request);
    
    console.log("Processed attribution data:", processedAttribution);

    const order = await db.orders.create({
      data: {
        order_id: body.order_id,
        invoice_id: body.invoice_id,
        order_date: new Date(body.order_date || new Date()),
        order_status: body.order_status || "processing",
        steadfast_status: body.steadfast_status,
        pathao_status: body.pathao_status,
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
        customer_id: body.customer_id,
        customer_name: body.customer_name,
        customer_email: body.customer_email,
        customer_phone: body.customer_phone,
        billing_first_name: body.billing_first_name,
        billing_last_name: body.billing_last_name,
        billing_company: body.billing_company,
        billing_address: body.billing_address,
        billing_city: body.billing_city,
        billing_state: body.billing_state,
        billing_postcode: body.billing_postcode,
        billing_country: body.billing_country,
        billing_email: body.billing_email,
        billing_phone: body.billing_phone,
        shipping_first_name: body.shipping_first_name,
        shipping_last_name: body.shipping_last_name,
        shipping_company: body.shipping_company,
        shipping_address_1: body.shipping_address_1,
        shipping_address_2: body.shipping_address_2,
        shipping_city: body.shipping_city,
        shipping_state: body.shipping_state,
        shipping_postcode: body.shipping_postcode,
        shipping_country: body.shipping_country,
        order_items: body.order_items,
        payment_method: body.payment_method,
        payment_method_title: body.payment_method_title,
        transaction_id: body.transaction_id,
        payment_status: body.payment_status,
        shipping_method: body.shipping_method,
        shipping_total: body.shipping_total ? parseFloat(body.shipping_total) : null,
        subtotal: body.subtotal ? parseFloat(body.subtotal) : null,
        total_price: totalPrice,
        tax_total: body.tax_total ? parseFloat(body.tax_total) : null,
        discount_total: body.discount_total ? parseFloat(body.discount_total) : null,
        coupon_codes: body.coupon_codes,
        order_notes: body.order_notes,
        customer_note: body.customer_note,
        meta_data: body.meta_data,
        store_id: store.id,
      },
    });

    return NextResponse.json({
      success: true,
      data: {
        id: order.id,
        order_id: order.order_id,
        order_status: order.order_status,
        created_at: order.created_at,
        origin: order.origin,
        device_type: order.device_type,
      },
    });
  } catch (error) {
    console.error("Error creating order:", error);
    
    // Handle Prisma unique constraint error specifically
    if (error instanceof Error && error.message.includes('Unique constraint failed on the constraint: `orders_order_id_key`')) {
      // Try to fetch the existing order
      try {
        const existingOrder = await db.orders.findUnique({
          where: {
            order_id: body?.order_id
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
          return NextResponse.json({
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
            }
          }, { status: 409 });
        }
      } catch (fetchError) {
        console.error("Error fetching existing order:", fetchError);
      }
    }
    
    return NextResponse.json(
      { success: false, message: "Failed to create order" },
      { status: 500 }
    );
  }
}
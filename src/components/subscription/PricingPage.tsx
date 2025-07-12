import React from 'react'

const PricingPage = () => {
  return (
    <div>PricingPage</div>
  )
}

export default PricingPage
// 'use client';

// import React, { useState } from 'react';
// import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
// import { Button } from '@/components/ui/button';
// import { Badge } from '@/components/ui/badge';
// import { useSubscription, useSubscriptionPlans } from '@/hooks/useSubscription';
// import { SubscriptionPlan } from '@/types/core';
// import { 
//   IconCheck, 
//   IconX, 
//   IconCrown,
//   IconPackage,
//   IconUsers,
//   IconMessage,
//   IconBrain,
//   IconShield,
//   IconShoppingCart,
//   IconTruck
// } from '@tabler/icons-react';

// export function PricingPage() {
//   const { subscription, updateSubscription } = useSubscription();
//   const { plans, loading } = useSubscriptionPlans();
//   const [updating, setUpdating] = useState<string | null>(null);

//   const handlePlanChange = async (planName: string) => {
//     if (updating) return;
    
//     try {
//       setUpdating(planName);
//       await updateSubscription(planName);
//       // You can add a success toast here
//     } catch (error) {
//       console.error('Failed to update subscription:', error);
//       // You can add an error toast here
//     } finally {
//       setUpdating(null);
//     }
//   };

//   const getFeatureIcon = (feature: string) => {
//     if (feature.includes('Store')) return <IconPackage className="h-4 w-4" />;
//     if (feature.includes('Order')) return <IconPackage className="h-4 w-4" />;
//     if (feature.includes('Customer')) return <IconUsers className="h-4 w-4" />;
//     if (feature.includes('OTP')) return <IconMessage className="h-4 w-4" />;
//     if (feature.includes('AI') || feature.includes('Risk')) return <IconBrain className="h-4 w-4" />;
//     if (feature.includes('Blacklist')) return <IconShield className="h-4 w-4" />;
//     if (feature.includes('Cart')) return <IconShoppingCart className="h-4 w-4" />;
//     if (feature.includes('Courier') || feature.includes('Integration')) return <IconTruck className="h-4 w-4" />;
//     return <IconCheck className="h-4 w-4" />;
//   };

//   if (loading) {
//     return (
//       <div className="container mx-auto px-4 py-8">
//         <div className="text-center mb-12">
//           <div className="h-8 bg-gray-200 rounded animate-pulse w-1/3 mx-auto mb-4"></div>
//           <div className="h-4 bg-gray-200 rounded animate-pulse w-1/2 mx-auto"></div>
//         </div>
//         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
//           {[1, 2, 3, 4].map((i) => (
//             <Card key={i} className="animate-pulse">
//               <CardHeader>
//                 <div className="h-6 bg-gray-200 rounded w-1/2 mb-2"></div>
//                 <div className="h-4 bg-gray-200 rounded w-3/4"></div>
//               </CardHeader>
//               <CardContent>
//                 <div className="space-y-3">
//                   <div className="h-4 bg-gray-200 rounded"></div>
//                   <div className="h-4 bg-gray-200 rounded w-2/3"></div>
//                   <div className="h-4 bg-gray-200 rounded w-3/4"></div>
//                 </div>
//               </CardContent>
//             </Card>
//           ))}
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="container mx-auto px-4 py-8">
//       {/* Header */}
//       <div className="text-center mb-12">
//         <h1 className="text-4xl font-bold mb-4">Choose Your Plan</h1>
//         <p className="text-xl text-gray-600 max-w-2xl mx-auto">
//           Select the perfect plan for your courier management needs. 
//           All plans include core features with different limits and premium features.
//         </p>
//       </div>

//       {/* Plans Grid */}
//       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-7xl mx-auto">
//         {plans.map((plan) => {
//           const isCurrentPlan = subscription?.plan_name === plan.name;
//           const isPopular = plan.popular;

//           return (
//             <Card 
//               key={plan.name} 
//               className={`relative ${isPopular ? 'border-2 border-blue-500 shadow-lg' : ''} ${
//                 isCurrentPlan ? 'ring-2 ring-green-500' : ''
//               }`}
//             >
//               {isPopular && (
//                 <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-blue-500 text-white">
//                   Most Popular
//                 </Badge>
//               )}
              
//               {isCurrentPlan && (
//                 <Badge className="absolute -top-3 right-4 bg-green-500 text-white">
//                   Current Plan
//                 </Badge>
//               )}

//               <CardHeader className="text-center">
//                 <div className="flex items-center justify-center mb-2">
//                   <IconCrown className="h-6 w-6 mr-2" />
//                   <CardTitle className="text-xl">{plan.display_name}</CardTitle>
//                 </div>
//                 <CardDescription className="text-sm">
//                   {plan.description}
//                 </CardDescription>
//                 <div className="mt-4">
//                   <span className="text-3xl font-bold">
//                     {plan.price === 0 ? 'Free' : `$${plan.price}`}
//                   </span>
//                   {plan.price > 0 && (
//                     <span className="text-gray-600">/{plan.billing_cycle}</span>
//                   )}
//                 </div>
//               </CardHeader>

//               <CardContent>
//                 <div className="space-y-4">
//                   {/* Features */}
//                   <div className="space-y-3">
//                     {plan.features.map((feature, index) => (
//                       <div key={index} className="flex items-center gap-2">
//                         <IconCheck className="h-4 w-4 text-green-600 flex-shrink-0" />
//                         <span className="text-sm">{feature.title}</span>
//                       </div>
//                     ))}
//                   </div>

//                   {/* Action Button */}
//                   <div className="pt-4">
//                     {isCurrentPlan ? (
//                       <Button 
//                         variant="outline" 
//                         className="w-full" 
//                         disabled
//                       >
//                         Current Plan
//                       </Button>
//                     ) : (
//                       <Button 
//                         className={`w-full ${isPopular ? 'bg-blue-600 hover:bg-blue-700' : ''}`}
//                         onClick={() => handlePlanChange(plan.name)}
//                         disabled={updating === plan.name}
//                       >
//                         {updating === plan.name ? (
//                           'Updating...'
//                         ) : plan.price === 0 ? (
//                           'Get Started'
//                         ) : (
//                           'Choose Plan'
//                         )}
//                       </Button>
//                     )}
//                   </div>
//                 </div>
//               </CardContent>
//             </Card>
//           );
//         })}
//       </div>

//       {/* Feature Comparison */}
//       <div className="mt-16">
//         <h2 className="text-2xl font-bold text-center mb-8">Feature Comparison</h2>
//         <div className="overflow-x-auto">
//           <table className="w-full border-collapse">
//             <thead>
//               <tr className="border-b">
//                 <th className="text-left p-4">Feature</th>
//                 {plans.map((plan) => (
//                   <th key={plan.name} className="text-center p-4 font-semibold">
//                     {plan.display_name}
//                   </th>
//                 ))}
//               </tr>
//             </thead>
//             <tbody>
//               <tr className="border-b">
//                 <td className="p-4 font-medium">Stores</td>
//                 {plans.map((plan) => (
//                   <td key={plan.name} className="text-center p-4">
//                     {plan.max_stores === -1 ? 'Unlimited' : plan.max_stores}
//                   </td>
//                 ))}
//               </tr>
//               <tr className="border-b">
//                 <td className="p-4 font-medium">Orders per Month</td>
//                 {plans.map((plan) => (
//                   <td key={plan.name} className="text-center p-4">
//                     {plan.max_orders === -1 ? 'Unlimited' : plan.max_orders.toLocaleString()}
//                   </td>
//                 ))}
//               </tr>
//               <tr className="border-b">
//                 <td className="p-4 font-medium">Customers</td>
//                 {plans.map((plan) => (
//                   <td key={plan.name} className="text-center p-4">
//                     {plan.max_customers === -1 ? 'Unlimited' : plan.max_customers.toLocaleString()}
//                   </td>
//                 ))}
//               </tr>
//               <tr className="border-b">
//                 <td className="p-4 font-medium">OTPs per Month</td>
//                 {plans.map((plan) => (
//                   <td key={plan.name} className="text-center p-4">
//                     {plan.max_otps === -1 ? 'Unlimited' : plan.max_otps.toLocaleString()}
//                   </td>
//                 ))}
//               </tr>
//               <tr className="border-b">
//                 <td className="p-4 font-medium">AI Risk Assessment</td>
//                 {plans.map((plan) => (
//                   <td key={plan.name} className="text-center p-4">
//                     {plan.ai_summary_enabled ? (
//                       <IconCheck className="h-5 w-5 text-green-600 mx-auto" />
//                     ) : (
//                       <IconX className="h-5 w-5 text-red-600 mx-auto" />
//                     )}
//                   </td>
//                 ))}
//               </tr>
//               <tr className="border-b">
//                 <td className="p-4 font-medium">Customer Blacklist</td>
//                 {plans.map((plan) => (
//                   <td key={plan.name} className="text-center p-4">
//                     {plan.blacklist_enabled ? (
//                       <IconCheck className="h-5 w-5 text-green-600 mx-auto" />
//                     ) : (
//                       <IconX className="h-5 w-5 text-red-600 mx-auto" />
//                     )}
//                   </td>
//                 ))}
//               </tr>
//               <tr className="border-b">
//                 <td className="p-4 font-medium">Abandoned Cart Recovery</td>
//                 {plans.map((plan) => (
//                   <td key={plan.name} className="text-center p-4">
//                     {plan.abandoned_cart_enabled ? (
//                       <IconCheck className="h-5 w-5 text-green-600 mx-auto" />
//                     ) : (
//                       <IconX className="h-5 w-5 text-red-600 mx-auto" />
//                     )}
//                   </td>
//                 ))}
//               </tr>
//               <tr>
//                 <td className="p-4 font-medium">Courier Integrations</td>
//                 {plans.map((plan) => (
//                   <td key={plan.name} className="text-center p-4">
//                     <div className="flex flex-wrap gap-1 justify-center">
//                       {plan.courier_integrations.map((courier) => (
//                         <Badge key={courier} variant="secondary" className="text-xs">
//                           {courier}
//                         </Badge>
//                       ))}
//                     </div>
//                   </td>
//                 ))}
//               </tr>
//             </tbody>
//           </table>
//         </div>
//       </div>
//     </div>
//   );
// } 
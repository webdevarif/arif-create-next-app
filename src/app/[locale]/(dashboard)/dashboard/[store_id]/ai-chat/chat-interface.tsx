'use client';

import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Icons } from '@/components/icons';
import { useAIChat } from '@/app/[locale]/hooks/useAIChat';
import { toast } from 'sonner';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { cn } from '@/app/[locale]/lib/utils';

interface AIChatInterfaceProps {
  storeId: number;
}

const AIChatInterface: React.FC<AIChatInterfaceProps> = ({ storeId }) => {
  const [message, setMessage] = useState('');
  const [showOrderForm, setShowOrderForm] = useState(false);
  const [activeTab, setActiveTab] = useState('chat');
  const [showProductForm, setShowProductForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [products, setProducts] = useState<any[]>([]);
  const [productFormData, setProductFormData] = useState({
    name: '',
    name_bn: '',
    category: '',
    description: '',
    description_bn: '',
    variants: [{ size: '', variant: '', price: 0 }]
  });
  const [orderFormData, setOrderFormData] = useState({
    name: '',
    phone: '',
    address: '',
    district: '',
    alternative_phone: '',
    email: '',
    item_description: '',
    order_notes: '',
    total_amount: '',
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const {
    session,
    messages,
    loading,
    error,
    sendingMessage,
    creatingOrder,
    orderData,
    shouldCreateOrder,
    sendMessage,
    createOrder,
    deleteSession,
    clearChatState,
    setOrderDataState,
    setShouldCreateOrderState,
    clearError,
  } = useAIChat(storeId);

  // Auto-scroll to bottom when new messages arrive
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    scrollToBottom();
  }, [messages, scrollToBottom]);

  // Handle message submission
  const handleSendMessage = useCallback(async () => {
    if (!message.trim() || sendingMessage) return;

    try {
      await sendMessage(message.trim());
      setMessage('');
    } catch (error) {
      toast.error('Failed to send message');
    }
  }, [message, sendingMessage, sendMessage]);

  // Handle Enter key press
  const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  }, [handleSendMessage]);

  // Handle order creation
  const handleCreateOrder = useCallback(async () => {
    if (!orderData) return;

    try {
      const result = await createOrder(orderData);
      if (result.success) {
        toast.success('Order created successfully!');
        setShowOrderForm(false);
        setOrderFormData({
          name: '',
          phone: '',
          address: '',
          district: '',
          alternative_phone: '',
          email: '',
          item_description: '',
          order_notes: '',
          total_amount: '',
        });
      } else {
        toast.error(result.message || 'Failed to create order');
      }
    } catch (error) {
      toast.error('Failed to create order');
    }
  }, [orderData, createOrder]);

  // Handle manual order form submission
  const handleManualOrderSubmit = useCallback(async () => {
    if (!orderFormData.name || !orderFormData.phone || !orderFormData.address || 
        !orderFormData.district || !orderFormData.item_description) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      const result = await createOrder({
        ...orderFormData,
        total_amount: orderFormData.total_amount ? parseFloat(orderFormData.total_amount) : undefined,
      });
      
      if (result.success) {
        toast.success('Order created successfully!');
        setShowOrderForm(false);
        setOrderFormData({
          name: '',
          phone: '',
          address: '',
          district: '',
          alternative_phone: '',
          email: '',
          item_description: '',
          order_notes: '',
          total_amount: '',
        });
      } else {
        toast.error(result.message || 'Failed to create order');
      }
    } catch (error) {
      toast.error('Failed to create order');
    }
  }, [orderFormData, createOrder]);

  // Clear chat
  const handleClearChat = useCallback(async () => {
    try {
      await deleteSession();
      clearChatState();
      toast.success('Chat cleared successfully');
    } catch (error) {
      toast.error('Failed to clear chat');
    }
  }, [deleteSession, clearChatState]);

  // Product management functions
  const handleAddProduct = useCallback(() => {
    setEditingProduct(null);
    setProductFormData({
      name: '',
      name_bn: '',
      category: '',
      description: '',
      description_bn: '',
      variants: [{ size: '', variant: '', price: 0 }]
    });
    setShowProductForm(true);
  }, []);

  const handleEditProduct = useCallback((product: any) => {
    setEditingProduct(product);
    setProductFormData({
      name: product.name,
      name_bn: product.name_bn,
      category: product.category,
      description: product.description,
      description_bn: product.description_bn,
      variants: product.variants
    });
    setShowProductForm(true);
  }, []);

  const handleDeleteProduct = useCallback((productId: number) => {
    setProducts(prev => prev.filter(p => p.id !== productId));
    toast.success('Product deleted successfully');
  }, []);

  const handleUpdateProduct = useCallback(() => {
    if (!editingProduct) return;
    
    const updatedProduct = {
      ...editingProduct,
      ...productFormData,
      variants: productFormData.variants.filter(v => v.size && v.price > 0)
    };
    
    setProducts(prev => prev.map(p => p.id === editingProduct.id ? updatedProduct : p));
    setEditingProduct(null);
    setShowProductForm(false);
    toast.success('Product updated successfully');
  }, [editingProduct, productFormData]);

  const addVariant = useCallback(() => {
    setProductFormData(prev => ({
      ...prev,
      variants: [...prev.variants, { size: '', variant: '', price: 0 }]
    }));
  }, []);

  const removeVariant = useCallback((index: number) => {
    setProductFormData(prev => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== index)
    }));
  }, []);

  const updateVariant = useCallback((index: number, field: 'size' | 'price', value: string | number) => {
    setProductFormData(prev => {
      const updatedVariants = [...prev.variants];
      updatedVariants[index] = { ...updatedVariants[index], [field]: value };
      return { ...prev, variants: updatedVariants };
    });
  }, []);

  // Format message timestamp
  const formatTime = (timestamp: string | Date) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <Icons.alert className="h-5 w-5" />
            Error Loading Chat
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground mb-4">{error}</p>
          <Button onClick={clearError} variant="outline">
            <Icons.loader className="h-4 w-4 mr-2" />
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="chat" className="flex items-center gap-2">
            <Icons.ai className="h-4 w-4" />
            Chat Interface
          </TabsTrigger>
          <TabsTrigger value="widget" className="flex items-center gap-2">
            <Icons.cogs className="h-4 w-4" />
            Widget Configuration
          </TabsTrigger>
          <TabsTrigger value="products" className="flex items-center gap-2">
            <Icons.package className="h-4 w-4" />
            Order Products
          </TabsTrigger>
        </TabsList>

        {/* Chat Interface Tab */}
        <TabsContent value="chat" className="space-y-4">
          <Card className="h-[600px] flex flex-col">
            <CardHeader className="flex-shrink-0">
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Icons.ai className="h-5 w-5" />
                  AI Chat Assistant
                </CardTitle>
                <div className="flex items-center gap-2">
                  {shouldCreateOrder && orderData && (
                    <Button
                      size="sm"
                      onClick={() => handleCreateOrder()}
                      disabled={creatingOrder}
                    >
                      {creatingOrder ? (
                        <>
                          <Icons.loader className="h-4 w-4 mr-2 animate-spin" />
                          Creating Order...
                        </>
                      ) : (
                        <>
                          <Icons.check className="h-4 w-4 mr-2" />
                          Create Order
                        </>
                      )}
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setShowOrderForm(true)}
                  >
                    <Icons.plus className="h-4 w-4 mr-2" />
                    Manual Order
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleClearChat}
                    disabled={loading}
                  >
                    <Icons.trash className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="flex-1 overflow-hidden">
              <div className="h-full flex flex-col">
                {/* Messages Container */}
                <div className="flex-1 overflow-y-auto space-y-4 p-4">
                  {loading && messages.length === 0 ? (
                    <div className="flex items-center justify-center h-full">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Icons.loader className="h-4 w-4 animate-spin" />
                        Loading chat...
                      </div>
                    </div>
                  ) : messages.length === 0 ? (
                    <div className="flex items-center justify-center h-full">
                      <div className="text-center space-y-2">
                        <Icons.ai className="h-12 w-12 mx-auto text-muted-foreground" />
                        <p className="text-muted-foreground">Start a conversation with our AI assistant</p>
                        <p className="text-sm text-muted-foreground">
                          Ask questions, get help, or place orders naturally
                        </p>
                      </div>
                    </div>
                  ) : (
                    messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={cn(
                          "flex gap-3 max-w-[80%]",
                          msg.role === 'user' ? 'ml-auto' : 'mr-auto'
                        )}
                      >
                        <div
                          className={cn(
                            "flex flex-col gap-2 p-3 rounded-lg",
                            msg.role === 'user'
                              ? 'bg-primary text-primary-foreground'
                              : 'bg-muted'
                          )}
                        >
                          <div className="flex items-center gap-2">
                            {msg.role === 'user' ? (
                              <Icons.user className="h-4 w-4" />
                            ) : (
                              <Icons.ai className="h-4 w-4" />
                            )}
                            <span className="text-sm font-medium">
                              {msg.role === 'user' ? 'You' : 'AI Assistant'}
                            </span>
                            <span className="text-xs opacity-70">
                              {formatTime(msg.created_at)}
                            </span>
                            {msg.message_type === 'order_created' && (
                              <Badge variant="secondary" className="text-xs">
                                Order Created
                              </Badge>
                            )}
                          </div>
                          <p className="whitespace-pre-wrap">{msg.content}</p>
                        </div>
                      </div>
                    ))
                  )}
                  <div ref={messagesEndRef} />
                </div>

                {/* Input Area */}
                <div className="flex-shrink-0 p-4 border-t">
                  <div className="flex gap-2">
                    <Textarea
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      onKeyPress={handleKeyPress}
                      placeholder="Type your message..."
                      className="min-h-[60px] max-h-[120px] resize-none"
                      disabled={sendingMessage}
                    />
                    <Button
                      onClick={handleSendMessage}
                      disabled={!message.trim() || sendingMessage}
                      className="self-end"
                    >
                      {sendingMessage ? (
                        <Icons.loader className="h-4 w-4 animate-spin" />
                      ) : (
                        <Icons.check className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Widget Configuration Tab */}
        <TabsContent value="widget" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Icons.cogs className="h-5 w-5" />
                Widget Configuration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div>
                  <Label htmlFor="widget-title">Widget Title</Label>
                  <Input
                    id="widget-title"
                    placeholder="AI Chat Assistant"
                    defaultValue="AI Chat Assistant"
                  />
                </div>
                
                <div>
                  <Label htmlFor="widget-color">Primary Color</Label>
                  <Input
                    id="widget-color"
                    type="color"
                    defaultValue="#3b82f6"
                    className="w-20 h-10"
                  />
                </div>
                
                <div>
                  <Label htmlFor="widget-position">Position</Label>
                  <Select defaultValue="bottom-right">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="bottom-right">Bottom Right</SelectItem>
                      <SelectItem value="bottom-left">Bottom Left</SelectItem>
                      <SelectItem value="top-right">Top Right</SelectItem>
                      <SelectItem value="top-left">Top Left</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label htmlFor="embed-code">Embed Code</Label>
                  <Textarea
                    id="embed-code"
                    value={`<script src="https://yourdomain.com/widget.js?store=${storeId}"></script>`}
                    readOnly
                    className="font-mono text-sm"
                  />
                </div>
                
                <Button className="w-full">
                  <Icons.copy className="h-4 w-4 mr-2" />
                  Copy Embed Code
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Order Products Tab */}
        <TabsContent value="products" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Icons.package className="h-5 w-5" />
                Order Products Management
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-medium">Product Management</h3>
                  <p className="text-muted-foreground">
                    Manage products that customers can order through the AI chat
                  </p>
                </div>
                <Button onClick={handleAddProduct}>
                  <Icons.plus className="h-4 w-4 mr-2" />
                  Add Product
                </Button>
              </div>
              
              <div className="space-y-4">
                {products.length === 0 ? (
                  <div className="text-center py-8">
                    <Icons.package className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                    <p className="text-muted-foreground">No products added yet</p>
                    <Button onClick={handleAddProduct} className="mt-2">
                      <Icons.plus className="h-4 w-4 mr-2" />
                      Add Your First Product
                    </Button>
                  </div>
                ) : (
                  products.map((product) => (
                    <div key={product.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <h4 className="font-medium">{product.name}</h4>
                        <p className="text-sm text-muted-foreground">{product.name_bn}</p>
                        <p className="text-sm text-muted-foreground">
                          {product.category} • {product.variants.length} variants • ৳{product.variants[0]?.price}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => handleEditProduct(product)}
                        >
                          <Icons.edit className="h-4 w-4" />
                        </Button>
                        <Button 
                          size="sm" 
                          variant="destructive"
                          onClick={() => handleDeleteProduct(product.id)}
                        >
                          <Icons.trash className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Manual Order Form Modal */}
      <Dialog open={showOrderForm} onOpenChange={setShowOrderForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Create Order Manually</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  value={orderFormData.name}
                  onChange={(e) => setOrderFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Customer name"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone *</Label>
                <Input
                  id="phone"
                  value={orderFormData.phone}
                  onChange={(e) => setOrderFormData(prev => ({ ...prev, phone: e.target.value }))}
                  placeholder="Phone number"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="address">Delivery Address *</Label>
              <Textarea
                id="address"
                value={orderFormData.address}
                onChange={(e) => setOrderFormData(prev => ({ ...prev, address: e.target.value }))}
                placeholder="Full delivery address"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="district">District *</Label>
                <Input
                  id="district"
                  value={orderFormData.district}
                  onChange={(e) => setOrderFormData(prev => ({ ...prev, district: e.target.value }))}
                  placeholder="District"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="alternative_phone">Alternative Phone</Label>
                <Input
                  id="alternative_phone"
                  value={orderFormData.alternative_phone}
                  onChange={(e) => setOrderFormData(prev => ({ ...prev, alternative_phone: e.target.value }))}
                  placeholder="Alternative phone"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                value={orderFormData.email}
                onChange={(e) => setOrderFormData(prev => ({ ...prev, email: e.target.value }))}
                placeholder="Email address"
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="item_description">Item Description *</Label>
              <Textarea
                id="item_description"
                value={orderFormData.item_description}
                onChange={(e) => setOrderFormData(prev => ({ ...prev, item_description: e.target.value }))}
                placeholder="Describe the items to order"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="total_amount">Total Amount</Label>
                <Input
                  id="total_amount"
                  type="number"
                  value={orderFormData.total_amount}
                  onChange={(e) => setOrderFormData(prev => ({ ...prev, total_amount: e.target.value }))}
                  placeholder="Total amount"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="order_notes">Order Notes</Label>
                <Input
                  id="order_notes"
                  value={orderFormData.order_notes}
                  onChange={(e) => setOrderFormData(prev => ({ ...prev, order_notes: e.target.value }))}
                  placeholder="Special instructions"
                />
              </div>
            </div>
            
            <div className="flex justify-end gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => setShowOrderForm(false)}
              >
                Cancel
              </Button>
              <Button
                onClick={handleManualOrderSubmit}
                disabled={creatingOrder}
              >
                {creatingOrder ? (
                  <>
                    <Icons.loader className="h-4 w-4 mr-2 animate-spin" />
                    Creating Order...
                  </>
                ) : (
                  'Create Order'
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Product Form Modal */}
      <Dialog open={showProductForm} onOpenChange={setShowProductForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingProduct ? 'Edit Product' : 'Add New Product'}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="product-name">Product Name (English)</Label>
                <Input
                  id="product-name"
                  value={productFormData.name}
                  onChange={(e) => setProductFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Product name in English"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="product-name-bn">Product Name (Bengali)</Label>
                <Input
                  id="product-name-bn"
                  value={productFormData.name_bn}
                  onChange={(e) => setProductFormData(prev => ({ ...prev, name_bn: e.target.value }))}
                  placeholder="Product name in Bengali"
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="product-category">Category</Label>
              <Select
                value={productFormData.category}
                onValueChange={(value) => setProductFormData(prev => ({ ...prev, category: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="clothing">Clothing</SelectItem>
                  <SelectItem value="footwear">Footwear</SelectItem>
                  <SelectItem value="electronics">Electronics</SelectItem>
                  <SelectItem value="accessories">Accessories</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="product-description">Description (English)</Label>
                <Textarea
                  id="product-description"
                  value={productFormData.description}
                  onChange={(e) => setProductFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Product description in English"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="product-description-bn">Description (Bengali)</Label>
                <Textarea
                  id="product-description-bn"
                  value={productFormData.description_bn}
                  onChange={(e) => setProductFormData(prev => ({ ...prev, description_bn: e.target.value }))}
                  placeholder="Product description in Bengali"
                />
              </div>
            </div>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>Variants/Sizes</Label>
                <Button size="sm" onClick={addVariant}>
                  <Icons.plus className="h-4 w-4 mr-1" />
                  Add Variant
                </Button>
              </div>
              {productFormData.variants.map((variant, index) => (
                <div key={index} className="flex gap-2 items-center">
                  <Input
                    placeholder="Size/Variant"
                    value={variant.size || variant.variant || ''}
                    onChange={(e) => updateVariant(index, 'size', e.target.value)}
                  />
                  <Input
                    type="number"
                    placeholder="Price"
                    value={variant.price}
                    onChange={(e) => updateVariant(index, 'price', parseInt(e.target.value) || 0)}
                  />
                  <Button
                    size="sm"
                    variant="destructive"
                    onClick={() => removeVariant(index)}
                  >
                    <Icons.trash className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
            
            <div className="flex justify-end gap-2 pt-4">
              <Button
                variant="outline"
                onClick={() => {
                  setShowProductForm(false);
                  setEditingProduct(null);
                  setProductFormData({
                    name: '',
                    name_bn: '',
                    category: '',
                    description: '',
                    description_bn: '',
                    variants: [{ size: '', variant: '', price: 0 }]
                  });
                }}
              >
                Cancel
              </Button>
              <Button
                onClick={editingProduct ? handleUpdateProduct : handleAddProduct}
                disabled={!productFormData.name || !productFormData.name_bn || !productFormData.category}
              >
                {editingProduct ? 'Update Product' : 'Add Product'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default AIChatInterface; 
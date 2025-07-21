'use client';

import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Icons } from '@/components/icons';
import { toast } from 'sonner';
import { AI_ROUTES } from '@/app/[locale]/lib/routes';

interface WidgetConfigProps {
  storeId: number;
  storeUrl: string;
}

const WidgetConfig: React.FC<WidgetConfigProps> = ({ storeId, storeUrl }) => {
  const [theme, setTheme] = useState('light');
  const [position, setPosition] = useState('bottom-right');
  const [language, setLanguage] = useState('en');
  const [showPreview, setShowPreview] = useState(false);

  const generateEmbedCode = () => {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const widgetUrl = AI_ROUTES.WIDGET(storeId, storeUrl, theme, position, language);
    
    return `<script src="${baseUrl}${widgetUrl}" async></script>`;
  };

  const copyToClipboard = async () => {
    const embedCode = generateEmbedCode();
    try {
      await navigator.clipboard.writeText(embedCode);
      toast.success('Embed code copied to clipboard!');
    } catch (error) {
      toast.error('Failed to copy embed code');
    }
  };

  const downloadScript = () => {
    const embedCode = generateEmbedCode();
    const blob = new Blob([embedCode], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'chat-widget-embed.html';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success('Embed code downloaded!');
  };

  const testWidget = () => {
    setShowPreview(true);
    const embedCode = generateEmbedCode();
    
    // Create a test page with the widget
    const testPage = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Chat Widget Test</title>
    <style>
        body { 
            font-family: Arial, sans-serif; 
            margin: 0; 
            padding: 20px; 
            background: #f5f5f5; 
        }
        .test-content {
            max-width: 800px;
            margin: 0 auto;
            background: white;
            padding: 40px;
            border-radius: 8px;
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        h1 { color: #333; }
        p { color: #666; line-height: 1.6; }
    </style>
</head>
<body>
    <div class="test-content">
        <h1>Chat Widget Test Page</h1>
        <p>This is a test page to demonstrate the chat widget functionality. The chat widget should appear in the bottom right corner of this page.</p>
        <p>You can click on the chat button to open the chat interface and test the conversation flow.</p>
        <p>This widget is configured for store ID: ${storeId}</p>
    </div>
    ${embedCode}
</body>
</html>`;

    const blob = new Blob([testPage], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    window.open(url, '_blank');
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Icons.cogs className="h-5 w-5" />
            Widget Configuration
          </CardTitle>
          <CardDescription>
            Configure and embed the AI chat widget on your website
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Configuration Options */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <Label htmlFor="theme">Theme</Label>
              <Select value={theme} onValueChange={setTheme}>
                <SelectTrigger>
                  <SelectValue placeholder="Select theme" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">Light</SelectItem>
                  <SelectItem value="dark">Dark</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="position">Position</Label>
              <Select value={position} onValueChange={setPosition}>
                <SelectTrigger>
                  <SelectValue placeholder="Select position" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="bottom-right">Bottom Right</SelectItem>
                  <SelectItem value="bottom-left">Bottom Left</SelectItem>
                  <SelectItem value="top-right">Top Right</SelectItem>
                  <SelectItem value="top-left">Top Left</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="language">Language</Label>
              <Select value={language} onValueChange={setLanguage}>
                <SelectTrigger>
                  <SelectValue placeholder="Select language" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="en">English</SelectItem>
                  <SelectItem value="bn">বাংলা (Bengali)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="store-url">Store URL</Label>
              <Input
                id="store-url"
                value={storeUrl}
                readOnly
                className="bg-muted"
              />
            </div>
          </div>

          {/* Preview */}
          <div className="space-y-2">
            <Label>Widget Preview</Label>
            <div className="border rounded-lg p-4 bg-muted/50">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-white text-xl">
                  💬
                </div>
                <div>
                  <p className="font-medium">Chat Widget</p>
                  <p className="text-sm text-muted-foreground">
                    Position: {position.replace('-', ' ')} | Theme: {theme} | Language: {language}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-3">
            <Button onClick={testWidget} variant="outline">
              <Icons.loader className="h-4 w-4 mr-2" />
              Test Widget
            </Button>
            <Button onClick={copyToClipboard}>
              <Icons.copy className="h-4 w-4 mr-2" />
              Copy Embed Code
            </Button>
            <Button onClick={downloadScript} variant="outline">
              <Icons.copy className="h-4 w-4 mr-2" />
              Download
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Embed Code */}
      <Card>
        <CardHeader>
          <CardTitle>Embed Code</CardTitle>
          <CardDescription>
            Copy this code and paste it into your website's HTML, just before the closing &lt;/body&gt; tag
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <pre className="bg-muted p-4 rounded-lg overflow-x-auto text-sm">
              <code>{generateEmbedCode()}</code>
            </pre>
            <Button
              size="sm"
              variant="outline"
              className="absolute top-2 right-2"
              onClick={copyToClipboard}
            >
              <Icons.copy className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Instructions */}
      <Card>
        <CardHeader>
          <CardTitle>Installation Instructions</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <h4 className="font-medium">Step 1: Copy the Embed Code</h4>
            <p className="text-sm text-muted-foreground">
              Copy the embed code from above or use the "Copy Embed Code" button.
            </p>
          </div>
          
          <div className="space-y-2">
            <h4 className="font-medium">Step 2: Add to Your Website</h4>
            <p className="text-sm text-muted-foreground">
              Paste the code just before the closing &lt;/body&gt; tag in your website's HTML.
            </p>
          </div>
          
          <div className="space-y-2">
            <h4 className="font-medium">Step 3: Test the Widget</h4>
            <p className="text-sm text-muted-foreground">
              Use the "Test Widget" button to see how it looks and functions on a test page.
            </p>
          </div>
          
          <div className="space-y-2">
            <h4 className="font-medium">Features</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• Automatic guest detection using IP address</li>
              <li>• Conversation memory across sessions</li>
              <li>• AI-powered responses</li>
              <li>• Order creation assistance</li>
              <li>• Responsive design</li>
              <li>• Customizable theme and position</li>
              <li>• Multi-language support</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default WidgetConfig; 
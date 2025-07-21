import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Chat Widget Demo - Fast Courier',
  description: 'See how the AI chat widget works on your website',
};

const ChatWidgetDemo = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Chat Widget Demo
            </h1>
            <p className="text-xl text-gray-600">
              This page demonstrates how the AI chat widget appears on your website
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                Features
              </h2>
              <ul className="space-y-3 text-gray-600">
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
                  Automatic guest detection using IP
                </li>
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
                  Conversation memory across sessions
                </li>
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
                  AI-powered responses
                </li>
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
                  Order creation assistance
                </li>
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
                  Customizable themes and positions
                </li>
                <li className="flex items-center">
                  <span className="w-2 h-2 bg-blue-500 rounded-full mr-3"></span>
                  Multi-language support
                </li>
              </ul>
            </div>

            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-2xl font-semibold text-gray-900 mb-4">
                Installation
              </h2>
              <div className="space-y-4 text-gray-600">
                <p>
                  Simply add one line of code to your website:
                </p>
                <div className="bg-gray-100 p-4 rounded-lg">
                  <code className="text-sm">
                    &lt;script src="https://your-domain.com/api/chat-widget?store_id=123&store_url=your-store.com" async&gt;&lt;/script&gt;
                  </code>
                </div>
                <p>
                  The widget will automatically appear in the bottom right corner of your website.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6">
              Sample Content
            </h2>
            <div className="prose max-w-none">
              <p className="text-gray-600 mb-4">
                This is a sample website page that demonstrates how the chat widget integrates seamlessly with your existing content. 
                The widget appears as a floating button in the bottom right corner and doesn't interfere with your website's design.
              </p>
              
              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                How It Works
              </h3>
              <p className="text-gray-600 mb-4">
                When visitors click on the chat button, they can start a conversation with your AI assistant. 
                The AI can answer questions about your products, help with order placement, and provide customer support.
              </p>

              <h3 className="text-xl font-semibold text-gray-900 mb-3">
                Benefits
              </h3>
              <ul className="text-gray-600 space-y-2">
                <li>• 24/7 customer support without human intervention</li>
                <li>• Automatic lead generation and order assistance</li>
                <li>• Improved customer engagement and satisfaction</li>
                <li>• Reduced support ticket volume</li>
                <li>• Scalable customer service solution</li>
              </ul>
            </div>
          </div>

          <div className="mt-12 text-center">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h3 className="text-lg font-semibold text-blue-900 mb-2">
                Ready to Get Started?
              </h3>
              <p className="text-blue-700 mb-4">
                Add the chat widget to your website and start providing AI-powered customer support today.
              </p>
              <a 
                href="/dashboard" 
                className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
              >
                Get Your Widget Code
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatWidgetDemo; 
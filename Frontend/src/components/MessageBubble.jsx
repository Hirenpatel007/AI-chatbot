import { Bot, FileText, User } from 'lucide-react';
import ReactMarkdown from 'react-markdown';

function MessageBubble({ message }) {
  const isUser = message.role === 'user';
  const isError = message.isError;

  return (
    <div className={`flex items-start gap-3 animate-fadeIn ${isUser ? 'flex-row-reverse' : ''}`}>
      {/* Avatar */}
      <div className={`
        w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0
        ${isUser
          ? 'bg-gradient-to-br from-purple-500 to-pink-600'
          : 'bg-gradient-to-br from-blue-500 to-cyan-600'
        }
      `}>
        {isUser ? (
          <User className="text-white" size={16} />
        ) : (
          <Bot className="text-white" size={16} />
        )}
      </div>

      {/* Message Content */}
      <div className={`
        max-w-[80%] px-4 py-3 rounded-2xl
        ${isUser
          ? 'bg-blue-600 text-white rounded-br-md'
          : isError
            ? 'bg-red-500/20 text-red-300 border border-red-500/30 rounded-bl-md'
            : 'bg-gray-700 text-gray-100 rounded-bl-md'
        }
      `}>
        {isUser ? (
          <p className="whitespace-pre-wrap">{message.content}</p>
        ) : (
          <div className="prose-chat">
            <ReactMarkdown
              components={{
                // Custom pre rendering for code blocks
                pre({ children }) {
                  return (
                    <pre className="bg-gray-800 p-4 rounded-lg overflow-x-auto my-2">
                      {children}
                    </pre>
                  );
                },
                // Custom code rendering
                code({ node, className, children, ...props }) {
                  const match = /language-(\w+)/.exec(className || '');
                  // If it's a code block with language, it will be inside the pre tag above.
                  // We just render the code content.
                  if (match) {
                    return (
                      <code className={className} {...props}>
                        {children}
                      </code>
                    );
                  }
                  // For inline code or blocks without language, we apply inline styling
                  // Note: Blocks without language will also get this style inside the pre, which is acceptable
                  return (
                    <code className="bg-gray-600 px-1.5 py-0.5 rounded text-sm" {...props}>
                      {children}
                    </code>
                  );
                },
                // Custom link rendering
                a({ node, children, href, ...props }) {
                  return (
                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 hover:underline"
                      {...props}
                    >
                      {children}
                    </a>
                  );
                },
              }}
            >
              {message.content}
            </ReactMarkdown>
          </div>
        )}

        {/* Sources */}
        {message.sources && message.sources.length > 0 && (
          <div className="mt-3 pt-3 border-t border-gray-600">
            <p className="text-xs text-gray-400 mb-2 flex items-center gap-1">
              <FileText size={12} />
              Sources:
            </p>
            <div className="flex flex-wrap gap-2">
              {message.sources.map((source, index) => (
                <span
                  key={index}
                  className="px-2 py-1 bg-gray-600 text-xs text-gray-300 rounded"
                >
                  {source.filename}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Timestamp */}
        <p className={`
          text-xs mt-2
          ${isUser ? 'text-blue-200' : 'text-gray-500'}
        `}>
          {new Date(message.timestamp).toLocaleTimeString([], {
            hour: '2-digit',
            minute: '2-digit'
          })}
        </p>
      </div>
    </div>
  );
}

export default MessageBubble;

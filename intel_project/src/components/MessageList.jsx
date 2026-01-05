import { Bot, User, FileText, Image as ImageIcon, ThumbsUp, ThumbsDown } from 'lucide-react'

const MessageList = ({ messages, onFeedback }) => {
  return (
    <div className="space-y-4">
      {messages.map((message) => (
        <div
          key={message.id}
          className={`flex gap-3 ${
            message.sender === 'user' ? 'justify-end' : 'justify-start'
          }`}
        >
          {message.sender === 'bot' && (
            <div className="flex-shrink-0 w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center">
              <Bot className="w-5 h-5 text-white" />
            </div>
          )}

          <div className="flex flex-col gap-1 max-w-[85%] md:max-w-[70%]">
            <div
              className={`rounded-lg px-4 py-3 ${
                message.sender === 'user'
                  ? 'bg-primary-500 text-white'
                  : 'bg-gray-100 text-gray-800'
              }`}
            >
              {message.files && message.files.length > 0 && (
                <div className="mb-2 flex flex-wrap gap-2">
                  {message.files.map((file, index) => (
                    <div
                      key={index}
                      className={`flex items-center gap-2 text-xs px-2 py-1 rounded ${
                        message.sender === 'user'
                          ? 'bg-primary-400 text-white'
                          : 'bg-white text-gray-700'
                      }`}
                    >
                      {file.type?.startsWith('image/') ? (
                        <ImageIcon className="w-3 h-3" />
                      ) : (
                        <FileText className="w-3 h-3" />
                      )}
                      <span className="truncate max-w-[150px]">{file.name}</span>
                    </div>
                  ))}
                </div>
              )}

              <p className="text-sm md:text-base whitespace-pre-wrap break-words">
                {message.text}
              </p>
            </div>

            {/* Timestamp and Feedback */}
            <div className={`flex items-center gap-2 ${
              message.sender === 'user' ? 'justify-end' : 'justify-start'
            }`}>
              <p className="text-xs text-gray-500">
                {new Date(message.timestamp).toLocaleTimeString([], {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
              
              {message.sender === 'bot' && (
                <div className="flex items-center gap-2 ml-2">
                  <button
                    onClick={() => onFeedback(message.id, 'up')}
                    className={`p-1 rounded hover:bg-gray-100 transition-colors ${
                      message.feedback === 'up' ? 'text-green-600' : 'text-gray-400'
                    }`}
                    title="Helpful"
                  >
                    <ThumbsUp className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => onFeedback(message.id, 'down')}
                    className={`p-1 rounded hover:bg-gray-100 transition-colors ${
                      message.feedback === 'down' ? 'text-red-600' : 'text-gray-400'
                    }`}
                    title="Not helpful"
                  >
                    <ThumbsDown className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>

          {message.sender === 'user' && (
            <div className="flex-shrink-0 w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-gray-600" />
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

export default MessageList









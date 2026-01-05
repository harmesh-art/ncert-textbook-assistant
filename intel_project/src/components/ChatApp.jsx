import { useState, useRef, useEffect } from 'react'
import { Send, Upload, FileText, Image as ImageIcon, X, BookOpen, LogOut, User, Settings, Globe } from 'lucide-react'
import FileUpload from './FileUpload'
import VoiceInput from './VoiceInput'
import MessageList from './MessageList'
import SettingsModal from './SettingsModal'
import { useAuth } from '../context/AuthContext'
import { saveMessage, getMessagesByUserId, getDatabaseStatus } from '../utils/database'
import { chatAPI } from '../utils/api'
import { LANGUAGES } from '../utils/constants'

function ChatApp() {
  const { user, logout, getUserDetails, saveUserDetails } = useAuth()
  const [messages, setMessages] = useState([])
  const [inputText, setInputText] = useState('')
  const [uploadedFiles, setUploadedFiles] = useState([])
  const [isUploading, setIsUploading] = useState(false)
  const [loadingMessages, setLoadingMessages] = useState(true)
  const [showSettings, setShowSettings] = useState(false)
  const [showLanguageDropdown, setShowLanguageDropdown] = useState(false)
  const [selectedLanguage, setSelectedLanguage] = useState('english') // Default language
  const [showUserHistory, setShowUserHistory] = useState(false)
  const [userHistory, setUserHistory] = useState([])
  const [loadingHistory, setLoadingHistory] = useState(false)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)
  const dbStatus = getDatabaseStatus()
  
  // Safe access to user
  const currentUser = user || null

  // Load user's previous messages and language preference
  useEffect(() => {
    const loadMessages = async () => {
      const dbStatus = getDatabaseStatus()
      
      // Load user's language preference
      const userDetails = getUserDetails();
      if (userDetails && userDetails.language) {
        setSelectedLanguage(userDetails.language);
      }
      
      if (!dbStatus.connected) {
        // Database not connected - show welcome message with error
        setMessages([
          {
            id: Date.now(),
            text: `Hello! I'm your NCERT Textbook Assistant. You can ask questions via text, use voice input, or upload PDF/image/text files!
\n\nNote: ${dbStatus.message}`,
            sender: 'bot',
            timestamp: new Date(),
          },
        ])
        setLoadingMessages(false)
        return
      } else {
        // Database is connected - just show the welcome message without the connection status
        if (!currentUser?.id) {
          // If not logged in, just show basic welcome and clear any existing messages
          setMessages([
            {
              id: Date.now(),
              text: `Hello! I'm your NCERT Textbook Assistant. You can ask questions via text, use voice input, or upload PDF/image/text files!`,
              sender: 'bot',
              timestamp: new Date(),
            },
          ])
          setLoadingMessages(false);
          return;
        }
      }

      if (currentUser?.id) {
        try {
          setLoadingMessages(true)
            const savedMessages = await getMessagesByUserId(currentUser.id)
          
          if (savedMessages.length > 0) {
            // Convert saved messages to display format
            const formattedMessages = savedMessages.map(msg => ({
              id: msg.id,
              text: msg.text,
              sender: msg.sender,
              timestamp: new Date(msg.timestamp),
              files: msg.files || null,
            }))
            setMessages(formattedMessages)
          } else {
            // Show welcome message if no previous messages
            setMessages([
              {
                id: Date.now(),
                text: `Hello ${currentUser.username}! I'm your NCERT Textbook Assistant. You can ask questions via text, use voice input, or upload PDF/image/text files!`,
                sender: 'bot',
                timestamp: new Date(),
              },
            ])
          }
        } catch (error) {
          console.error('Error loading messages:', error)
          setMessages([
            {
              id: Date.now(),
              text: `Hello ${currentUser?.username || 'User'}! I'm your NCERT Textbook Assistant.
\n\nNote: ${error.message}`,
              sender: 'bot',
              timestamp: new Date(),
            },
          ])
        } finally {
          setLoadingMessages(false)
        }
      }
    }

    loadMessages()
  }, [currentUser, getUserDetails])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  // State for API communication
  const [isProcessing, setIsProcessing] = useState(false)

  const handleSendMessage = async () => {
    if (!inputText.trim() && uploadedFiles.length === 0) return

    const userMessage = {
      id: Date.now(),
      text: inputText || `Uploaded ${uploadedFiles.length} file(s)`,
      sender: 'user',
      timestamp: new Date(),
      files: uploadedFiles.length > 0 ? uploadedFiles.map(f => ({ name: f.name, type: f.type })) : null,
    }

    setMessages(prev => [...prev, userMessage])
    
    // Save user message to database
    if (dbStatus.connected && currentUser?.id) {
      try {
        await saveMessage({
          userId: currentUser.id,
          text: userMessage.text,
          sender: 'user',
          files: userMessage.files,
        })
      } catch (error) {
        console.error('Error saving message:', error)
        // Show error message to user
        const errorMsg = {
          id: Date.now() + 0.5,
          text: `⚠️ ${error.message}`,
          sender: 'bot',
          timestamp: new Date(),
        }
        setMessages(prev => [...prev, errorMsg])
      }
    }

    setInputText('')

    // Show processing state
    setIsProcessing(true)
    setIsUploading(true)

    try {
      // Call backend API with selected language
      const response = await chatAPI.sendMessage(inputText, selectedLanguage)
      
      const botMessage = {
        id: response.chat_id,
        text: response.response_text,
        sender: 'bot',
        timestamp: new Date(),
      }

      setMessages(prev => [...prev, botMessage])
      
      // Save bot message to database
      if (dbStatus.connected && currentUser?.id) {
        try {
          await saveMessage({
            userId: currentUser.id,
            text: botMessage.text,
            sender: 'bot',
            files: null,
          })
        } catch (error) {
          console.error('Error saving bot message:', error)
        }
      }
    } catch (error) {
      console.error('Error getting response from backend:', error)
      
      const errorMessage = {
        id: Date.now() + 1,
        text: `Error: ${error.message || 'Failed to get response from server'}`,
        sender: 'bot',
        timestamp: new Date(),
      }
      
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsProcessing(false)
      setIsUploading(false)
      setUploadedFiles([])
    }
  }

  const handleFileUpload = (files) => {
    setUploadedFiles(files)
  }

  const handleVoiceText = (text) => {
    setInputText(prev => prev + (prev ? ' ' : '') + text)
  }

  const handleFeedback = async (messageId, type) => {
    setMessages(prev => prev.map(msg => 
      msg.id === messageId ? { ...msg, feedback: type } : msg
    ))
    
    try {
      // Send feedback to backend
      const feedbackScore = type === 'up' ? 1 : -1;
      await chatAPI.sendFeedback(messageId, feedbackScore);
      console.log(`Feedback sent: ${type} for message ${messageId}`);
    } catch (error) {
      console.error('Error sending feedback to backend:', error);
    }
  }

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const handleTextareaChange = (e) => {
    setInputText(e.target.value)
    // Auto-resize textarea
    const textarea = e.target
    textarea.style.height = 'auto'
    textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`
  }

  const fetchUserHistory = async () => {
    if (!currentUser?.id) return;
    
    setLoadingHistory(true);
    try {
      const allMessages = await getMessagesByUserId(currentUser.id);
      
      // Group messages by session (you might want to modify this logic based on your needs)
      // For now, we'll just get the most recent conversations
      const groupedHistory = allMessages.reduce((acc, msg) => {
        const date = new Date(msg.timestamp).toDateString();
        if (!acc[date]) {
          acc[date] = [];
        }
        acc[date].push(msg);
        return acc;
      }, {});
      
      setUserHistory(groupedHistory);
    } catch (error) {
      console.error('Error fetching user history:', error);
      setUserHistory({});
    } finally {
      setLoadingHistory(false);
    }
  };

  const toggleUserHistory = async () => {
    if (!showUserHistory) {
      await fetchUserHistory();
    }
    setShowUserHistory(!showUserHistory);
    // Close other dropdowns
    setShowLanguageDropdown(false);
    setShowSettings(false);
  }

  if (loadingMessages) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your messages...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200 px-4 py-3 md:px-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-primary-500 p-2 rounded-lg">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-gray-800">
                NCERT Textbook Assistant
              </h1>
              <p className="text-xs md:text-sm text-gray-500">
                Ask questions via text, voice, or upload PDF/image/text files
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            {currentUser && (
              <>
                <div className="flex items-center gap-2 px-3 py-2 bg-gray-100 rounded-lg hover:bg-gray-200 cursor-pointer" onClick={toggleUserHistory}>
                  <User className="w-4 h-4 text-gray-600" />
                  <span className="text-sm font-medium text-gray-700 hidden sm:inline">
                    {currentUser.username}
                  </span>
                </div>
                
                {/* User History Dropdown */}
                {showUserHistory && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 z-50 max-h-96 overflow-y-auto">
                    <div className="p-4 border-b border-gray-200">
                      <h3 className="font-semibold text-gray-800">Your Chat History</h3>
                    </div>
                    {loadingHistory ? (
                      <div className="p-4 flex justify-center">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary-500"></div>
                      </div>
                    ) : Object.keys(userHistory).length === 0 ? (
                      <div className="p-4 text-center text-gray-500">
                        No chat history available
                      </div>
                    ) : (
                      <div className="py-2">
                        {Object.entries(userHistory).map(([date, messages]) => (
                          <div key={date} className="border-b border-gray-100 last:border-b-0">
                            <div className="px-4 py-2 bg-gray-50 text-xs font-medium text-gray-500">
                              {date}
                            </div>
                            <div className="max-h-48 overflow-y-auto">
                              {messages.slice(-5).map((msg, idx) => ( // Show last 5 messages per day
                                <div 
                                  key={msg.id || idx}
                                  className={`px-4 py-2 text-sm cursor-pointer hover:bg-gray-50 ${msg.sender === 'user' ? 'text-blue-600' : 'text-gray-700'}`}
                                  onClick={() => {
                                    // Load this message context (optional functionality)
                                    // You could implement logic to load the conversation
                                    console.log('Loading conversation:', msg);
                                  }}
                                >
                                  <div className="truncate">{msg.text?.substring(0, 60)}{msg.text?.length > 60 ? '...' : ''}</div>
                                  <div className="text-xs text-gray-400 mt-1">
                                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
                {/* Language Selector */}
                <div className="relative">
                  <button
                    onClick={() => {
                      setShowLanguageDropdown(!showLanguageDropdown);
                      setShowUserHistory(false);
                    }}
                    className="bg-gray-100 hover:bg-gray-200 text-gray-700 p-2 rounded-lg transition-colors duration-200 flex items-center gap-2"
                    title="Change Language"
                  >
                    <Globe className="w-5 h-5" />
                    <span className="hidden md:inline text-sm font-medium">
                      {LANGUAGES.find(lang => lang.value === selectedLanguage)?.label || 'Language'}
                    </span>
                  </button>
                  
                  {/* Language Dropdown */}
                  {showLanguageDropdown && (
                    <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                      <div className="py-1">
                        {LANGUAGES.map((language) => (
                          <button
                            key={language.value}
                            onClick={() => {
                              setSelectedLanguage(language.value);
                              setShowLanguageDropdown(false);
                              // Update user details to include language preference
                              const userDetails = getUserDetails();
                              if (userDetails) {
                                saveUserDetails({
                                  ...userDetails,
                                  language: language.value
                                });
                              }
                            }}
                            className={`w-full text-left px-4 py-2 text-sm ${selectedLanguage === language.value ? 'bg-primary-100 text-primary-700' : 'text-gray-700 hover:bg-gray-100'}`}
                          >
                            {language.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                <button
                  onClick={() => {
                    setShowSettings(true);
                    setShowUserHistory(false);
                  }}
                  className="bg-gray-100 hover:bg-gray-200 text-gray-700 p-2 rounded-lg transition-colors duration-200 flex items-center gap-2"
                  title="Settings"
                >
                  <Settings className="w-5 h-5" />
                  <span className="hidden md:inline text-sm font-medium">Settings</span>
                </button>
                <button
                  onClick={() => {
                    setShowUserHistory(false);
                    setMessages([]); // Clear UI messages immediately on logout
                    logout();
                  }}
                  className="bg-red-500 hover:bg-red-600 text-white p-2 rounded-lg transition-colors duration-200 flex items-center gap-2"
                  title="Logout"
                >
                  <LogOut className="w-5 h-5" />
                  <span className="hidden md:inline text-sm font-medium">Logout</span>
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden flex flex-col max-w-6xl w-full mx-auto px-4 py-4 md:px-6">
        {/* Settings Modal */}
        {showSettings && <SettingsModal onClose={() => setShowSettings(false)} />}
        
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto rounded-lg bg-white shadow-sm mb-4 p-4 md:p-6">
          <MessageList messages={messages} onFeedback={handleFeedback} />
          {isUploading && (
            <div className="flex items-center gap-2 text-gray-500 mt-4">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary-500"></div>
              <span className="text-sm">Processing...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* File Upload Section */}
        {uploadedFiles.length > 0 && (
          <div className="mb-3 flex flex-wrap gap-2">
            {uploadedFiles.map((file, index) => (
              <div
                key={index}
                className="flex items-center gap-2 bg-primary-50 border border-primary-200 rounded-lg px-3 py-2 text-sm"
              >
                {file.type?.startsWith('image/') ? (
                  <ImageIcon className="w-4 h-4 text-primary-600" />
                ) : (
                  <FileText className="w-4 h-4 text-primary-600" />
                )}
                <span className="text-gray-700 truncate max-w-[200px]">
                  {file.name}
                </span>
                <button
                  onClick={() => setUploadedFiles(prev => prev.filter((_, i) => i !== index))}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Input Area */}
        <div className="bg-white rounded-lg shadow-lg border border-gray-200 p-3 md:p-4">
          <div className="flex items-end gap-2 md:gap-3">
            <FileUpload onFileUpload={handleFileUpload} />
            <VoiceInput onVoiceText={handleVoiceText} />
            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                value={inputText}
                onChange={handleTextareaChange}
                onKeyPress={handleKeyPress}
                placeholder="Ask a question, upload files (PDF/image/text), or use voice input..."
                className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent resize-none text-sm md:text-base overflow-y-auto"
                rows="1"
                style={{ minHeight: '48px', maxHeight: '120px' }}
              />
            </div>
            <button
              onClick={handleSendMessage}
              disabled={(!inputText.trim() && uploadedFiles.length === 0) || isUploading}
              className="bg-primary-500 hover:bg-primary-600 disabled:bg-gray-300 disabled:cursor-not-allowed text-white p-3 rounded-lg transition-colors duration-200 flex-shrink-0"
            >
              <Send className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ChatApp


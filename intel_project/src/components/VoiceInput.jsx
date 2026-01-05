import { useState, useRef, useEffect } from 'react'
import { Mic, MicOff, Square } from 'lucide-react'

const VoiceInput = ({ onVoiceText }) => {
  const [isRecording, setIsRecording] = useState(false)
  const [isSupported, setIsSupported] = useState(false)
  const recognitionRef = useRef(null)
  const isRecordingRef = useRef(false)
  const onVoiceTextRef = useRef(onVoiceText)

  // Keep callback ref updated
  useEffect(() => {
    onVoiceTextRef.current = onVoiceText
  }, [onVoiceText])

  useEffect(() => {
    // Check if browser supports speech recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition
    if (SpeechRecognition) {
      setIsSupported(true)
      const recognition = new SpeechRecognition()
      recognition.continuous = true
      recognition.interimResults = true
      recognition.lang = 'en-US'

      recognition.onresult = (event) => {
        let transcript = ''
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript
        }
        if (transcript.trim()) {
          // Use the latest onVoiceText callback via ref
          onVoiceTextRef.current(transcript)
        }
      }

      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error)
        if (event.error === 'no-speech' || event.error === 'aborted') {
          setIsRecording(false)
        }
      }

      recognition.onend = () => {
        // Only restart if we're still supposed to be recording
        if (isRecordingRef.current) {
          try {
            recognition.start()
          } catch (e) {
            setIsRecording(false)
            isRecordingRef.current = false
          }
        }
      }

      recognitionRef.current = recognition
    }

    return () => {
      // Cleanup
      isRecordingRef.current = false
      if (recognitionRef.current) {
        try {
          recognitionRef.current.stop()
        } catch (e) {
          // Ignore errors on cleanup
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const startRecording = () => {
    if (recognitionRef.current && !isRecordingRef.current) {
      try {
        isRecordingRef.current = true
        recognitionRef.current.start()
        setIsRecording(true)
      } catch (e) {
        console.error('Error starting recognition:', e)
        setIsRecording(false)
        isRecordingRef.current = false
      }
    }
  }

  const stopRecording = () => {
    if (recognitionRef.current && isRecordingRef.current) {
      try {
        isRecordingRef.current = false
        recognitionRef.current.stop()
        setIsRecording(false)
      } catch (e) {
        console.error('Error stopping recognition:', e)
        setIsRecording(false)
        isRecordingRef.current = false
      }
    }
  }

  const handleToggle = () => {
    if (isRecording) {
      stopRecording()
    } else {
      startRecording()
    }
  }

  if (!isSupported) {
    return (
      <button
        disabled
        className="bg-gray-100 text-gray-400 p-3 rounded-lg cursor-not-allowed flex-shrink-0"
        title="Voice input not supported in this browser"
      >
        <MicOff className="w-5 h-5" />
      </button>
    )
  }

  return (
    <button
      onClick={handleToggle}
      className={`${
        isRecording
          ? 'bg-red-500 hover:bg-red-600 text-white animate-pulse'
          : 'bg-gray-100 hover:bg-gray-200 text-gray-700'
      } p-3 rounded-lg transition-colors duration-200 flex-shrink-0`}
      title={isRecording ? 'Stop recording' : 'Start voice input'}
    >
      {isRecording ? (
        <Square className="w-5 h-5" />
      ) : (
        <Mic className="w-5 h-5" />
      )}
    </button>
  )
}

export default VoiceInput


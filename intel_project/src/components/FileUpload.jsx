import { useRef } from 'react'
import { Upload, FileText, Image as ImageIcon } from 'lucide-react'

const FileUpload = ({ onFileUpload }) => {
  const fileInputRef = useRef(null)

  const handleFileChange = (e) => {
    const files = Array.from(e.target.files)
    const validFiles = files.filter(file => {
      const isPDF = file.type === 'application/pdf'
      const isImage = file.type.startsWith('image/')
      const isText = file.type === 'text/plain' || file.name.endsWith('.txt')
      return isPDF || isImage || isText
    })
    
    if (validFiles.length > 0) {
      onFileUpload(validFiles)
    } else {
      alert('Please upload PDF files, images, or text files')
    }
    
    // Reset input
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleClick = () => {
    fileInputRef.current?.click()
  }

  return (
    <div>
      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,image/*,.txt,text/plain"
        multiple
        onChange={handleFileChange}
        className="hidden"
      />
      <button
        onClick={handleClick}
        className="bg-gray-100 hover:bg-gray-200 text-gray-700 p-3 rounded-lg transition-colors duration-200 flex-shrink-0"
        title="Upload PDF, Image, or Text file"
      >
        <Upload className="w-5 h-5" />
      </button>
    </div>
  )
}

export default FileUpload


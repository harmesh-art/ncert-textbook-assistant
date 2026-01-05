import { useState, useRef, useEffect } from 'react'
import { ChevronDown, BookOpen } from 'lucide-react'

const SubjectSelector = ({ subjects, selectedSubject, onSelectSubject }) => {
  const [isOpen, setIsOpen] = useState(false)
  const dropdownRef = useRef(null)

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const selectedSubjectLabel = subjects.find(s => s.value === selectedSubject)?.label || 'All Subjects'

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 bg-primary-50 hover:bg-primary-100 border border-primary-200 rounded-lg text-sm font-medium text-primary-700 transition-colors"
      >
        <BookOpen className="w-4 h-4" />
        <span className="hidden sm:inline">{selectedSubjectLabel}</span>
        <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50 py-1">
          <button
            onClick={() => {
              onSelectSubject('')
              setIsOpen(false)
            }}
            className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 ${
              !selectedSubject ? 'bg-primary-50 text-primary-700 font-medium' : 'text-gray-700'
            }`}
          >
            All Subjects
          </button>
          {subjects.map((subject) => (
            <button
              key={subject.value}
              onClick={() => {
                onSelectSubject(subject.value)
                setIsOpen(false)
              }}
              className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 ${
                selectedSubject === subject.value
                  ? 'bg-primary-50 text-primary-700 font-medium'
                  : 'text-gray-700'
              }`}
            >
              {subject.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default SubjectSelector









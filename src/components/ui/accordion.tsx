import * as React from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

interface AccordionProps {
  children: React.ReactNode
  type?: "single" | "multiple"
  defaultValue?: string | string[]
}

interface AccordionItemProps {
  children: React.ReactNode
  value: string
}

interface AccordionTriggerProps {
  children: React.ReactNode
  className?: string
}

interface AccordionContentProps {
  children: React.ReactNode
  className?: string
}

const AccordionContext = React.createContext<{
  expandedItems: Set<string>
  toggleItem: (value: string) => void
} | null>(null)

const AccordionItemContext = React.createContext<{ value: string } | null>(null)

const Accordion = ({ children, type = "single", defaultValue }: AccordionProps) => {
  const [expandedItems, setExpandedItems] = React.useState<Set<string>>(() => {
    if (Array.isArray(defaultValue)) {
      return new Set(defaultValue)
    }
    return defaultValue ? new Set([defaultValue]) : new Set()
  })

  const toggleItem = (value: string) => {
    setExpandedItems((prev) => {
      const next = new Set(prev)
      if (next.has(value)) {
        next.delete(value)
      } else {
        if (type === "single") {
          next.clear()
        }
        next.add(value)
      }
      return next
    })
  }

  return (
    <AccordionContext.Provider value={{ expandedItems, toggleItem }}>
      <div className="space-y-2">{children}</div>
    </AccordionContext.Provider>
  )
}

const AccordionItem = ({ children, value }: AccordionItemProps) => {
  return (
    <AccordionItemContext.Provider value={{ value }}>
      <div className="border dark:border-gray-700 rounded-lg overflow-hidden">
        {children}
      </div>
    </AccordionItemContext.Provider>
  )
}

const AccordionTrigger = ({ children, className }: AccordionTriggerProps) => {
  const context = React.useContext(AccordionContext)
  const itemContext = React.useContext(AccordionItemContext)

  if (!context || !itemContext) {
    throw new Error("AccordionTrigger must be used within Accordion and AccordionItem")
  }

  const { expandedItems, toggleItem } = context
  const { value } = itemContext
  const isExpanded = expandedItems.has(value)

  return (
    <button
      onClick={() => toggleItem(value)}
      className={cn(
        "flex w-full items-center justify-between p-4 font-medium transition-all hover:bg-gray-50 dark:hover:bg-gray-700/50",
        className
      )}
    >
      {children}
      <ChevronDown
        className={cn(
          "h-4 w-4 shrink-0 transition-transform duration-200",
          isExpanded && "rotate-180"
        )}
      />
    </button>
  )
}

const AccordionContent = ({ children, className }: AccordionContentProps) => {
  const context = React.useContext(AccordionContext)
  const itemContext = React.useContext(AccordionItemContext)

  if (!context || !itemContext) {
    throw new Error("AccordionContent must be used within Accordion and AccordionItem")
  }

  const { expandedItems } = context
  const { value } = itemContext
  const isExpanded = expandedItems.has(value)

  return (
    <div
      className={cn(
        "overflow-hidden transition-all duration-200",
        isExpanded ? "max-h-[2000px]" : "max-h-0"
      )}
    >
      <div className={cn("p-4 pt-0", className)}>{children}</div>
    </div>
  )
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent }

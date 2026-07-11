import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

/**
 * MarkdownRenderer - Converts markdown text to beautifully formatted HTML
 *
 * Features:
 * - **Bold text**
 * - *Italic text*
 * - Bullet lists
 * - Numbered lists
 * - Headings
 * - Links
 * - Line breaks
 *
 * Usage:
 * <MarkdownRenderer text={data.actionPlan} />
 */
export default function MarkdownRenderer({ text, className = "" }) {
  if (!text || typeof text !== "string") {
    return <p className="text-sm text-slate-500 italic">No data available</p>;
  }

  return (
    <div className={`prose prose-green prose-sm max-w-none ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          // Customize paragraph styling
          p: ({ node, ...props }) => (
            <p className="text-slate-700 leading-relaxed mb-3" {...props} />
          ),
          // Customize list styling
          ul: ({ node, ...props }) => (
            <ul
              className="list-disc list-inside space-y-1 text-slate-700"
              {...props}
            />
          ),
          ol: ({ node, ...props }) => (
            <ol
              className="list-decimal list-inside space-y-1 text-slate-700"
              {...props}
            />
          ),
          // Customize list items
          li: ({ node, ...props }) => (
            <li className="text-slate-700 leading-relaxed" {...props} />
          ),
          // Customize bold text
          strong: ({ node, ...props }) => (
            <strong className="font-semibold text-slate-900" {...props} />
          ),
          // Customize headings
          h1: ({ node, ...props }) => (
            <h1
              className="text-2xl font-bold text-slate-900 mb-3 mt-4"
              {...props}
            />
          ),
          h2: ({ node, ...props }) => (
            <h2
              className="text-xl font-bold text-slate-900 mb-2 mt-3"
              {...props}
            />
          ),
          h3: ({ node, ...props }) => (
            <h3
              className="text-lg font-semibold text-slate-900 mb-2 mt-2"
              {...props}
            />
          ),
          // Customize links
          a: ({ node, ...props }) => (
            <a
              className="text-green-600 hover:text-green-700 underline"
              target="_blank"
              rel="noopener noreferrer"
              {...props}
            />
          ),
          // Customize code blocks
          code: ({ node, inline, ...props }) =>
            inline ? (
              <code
                className="bg-slate-100 text-slate-800 px-1.5 py-0.5 rounded text-sm"
                {...props}
              />
            ) : (
              <code
                className="block bg-slate-100 text-slate-800 p-3 rounded-md text-sm"
                {...props}
              />
            ),
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
}

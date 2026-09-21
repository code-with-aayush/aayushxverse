import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSanitize from "rehype-sanitize";
import { CodeBlock } from "./CodeBlock";

/**
 * Renders admin-authored Markdown for public content pages.
 *
 * Raw HTML is never parsed: `react-markdown` does not enable `rehype-raw`, and
 * `rehype-sanitize` runs the GitHub schema over the resulting tree as a second
 * barrier. Nothing here touches `dangerouslySetInnerHTML`.
 */
export function Markdown({ content }: { content: string }) {
  return (
    <div className="ax-prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSanitize]}
        components={{
          // CodeBlock renders its own <pre>, so the wrapper is unwrapped here to
          // avoid invalid nested <pre> elements.
          pre: ({ children }) => <>{children}</>,
          code: ({ className, children }) => {
            const text = String(children ?? "").replace(/\n$/, "");
            const language = /language-([\w-]+)/.exec(className ?? "")?.[1];
            const isBlock = Boolean(language) || text.includes("\n");
            if (isBlock) return <CodeBlock code={text} language={language} />;
            return <code className="ax-inline-code">{children}</code>;
          },
          a: ({ href, children }) => {
            const isExternal = Boolean(href && /^https?:\/\//i.test(href));
            return (
              <a
                href={href}
                {...(isExternal ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                {children}
              </a>
            );
          },
          table: ({ children }) => (
            <div className="ax-prose__table-scroll">
              <table>{children}</table>
            </div>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}

import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

const GROUP_COLORS = {
  "strategy-and-business": "#3f6fb5",
  "coffee-and-product": "#8a5a3b",
  finance: "#2f8a5b",
  "legal-and-compliance": "#7a4fa3",
  "design-build-and-technology": "#c07a1e",
  "operations-and-people": "#b4486a",
  "marketing-and-community": "#d0573a",
  risk: "#5c6b78",
  meta: "#2a8c96",
};

export function Avatar({ agent, size = 34 }) {
  return (
    <span className="avatar" style={{ width: size, height: size, background: GROUP_COLORS[agent?.group] || "#6b5444", fontSize: size * 0.42 }} aria-hidden>
      {(agent?.name || "?").slice(0, 1)}
    </span>
  );
}

export function ModelBadge({ model }) {
  return <span className={`model model-${model}`}>{model}</span>;
}

export function Markdown({ children }) {
  return (
    <div className="markdown">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={{ a: (props) => <a {...props} target="_blank" rel="noreferrer" /> }}>
        {children || ""}
      </ReactMarkdown>
    </div>
  );
}

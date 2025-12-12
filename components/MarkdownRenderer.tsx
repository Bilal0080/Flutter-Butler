import React from 'react';
import ReactMarkdown from 'react-markdown';
import { PrismLight as SyntaxHighlighter } from 'react-syntax-highlighter';
import { vscDarkPlus } from 'react-syntax-highlighter/dist/esm/styles/prism';
import dart from 'react-syntax-highlighter/dist/esm/languages/prism/dart';
import yaml from 'react-syntax-highlighter/dist/esm/languages/prism/yaml';
import bash from 'react-syntax-highlighter/dist/esm/languages/prism/bash';
import json from 'react-syntax-highlighter/dist/esm/languages/prism/json';

// Register languages we expect to use often
SyntaxHighlighter.registerLanguage('dart', dart);
SyntaxHighlighter.registerLanguage('yaml', yaml);
SyntaxHighlighter.registerLanguage('bash', bash);
SyntaxHighlighter.registerLanguage('json', json);

interface MarkdownRendererProps {
  content: string;
}

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content }) => {
  return (
    <ReactMarkdown
      components={{
        code({ node, inline, className, children, ...props }: any) {
          const match = /language-(\w+)/.exec(className || '');
          return !inline && match ? (
            <div className="rounded-lg overflow-hidden my-4 shadow-lg border border-gray-700">
              <div className="bg-gray-800 px-4 py-1 text-xs text-gray-400 border-b border-gray-700 flex justify-between items-center">
                <span className="uppercase font-semibold">{match[1]}</span>
                <span>Code Block</span>
              </div>
              <SyntaxHighlighter
                style={vscDarkPlus}
                language={match[1]}
                PreTag="div"
                customStyle={{ margin: 0, padding: '1rem', fontSize: '0.9rem' }}
                {...props}
              >
                {String(children).replace(/\n$/, '')}
              </SyntaxHighlighter>
            </div>
          ) : (
            <code className={`${className} bg-gray-800 text-gray-200 px-1.5 py-0.5 rounded text-sm`} {...props}>
              {children}
            </code>
          );
        },
        h1: ({ children }) => <h1 className="text-2xl font-bold mb-4 text-flutter-light border-b border-gray-700 pb-2">{children}</h1>,
        h2: ({ children }) => <h2 className="text-xl font-semibold mb-3 text-flutter-light mt-6">{children}</h2>,
        h3: ({ children }) => <h3 className="text-lg font-medium mb-2 text-gray-200 mt-4">{children}</h3>,
        p: ({ children }) => <p className="mb-3 leading-relaxed text-gray-300">{children}</p>,
        ul: ({ children }) => <ul className="list-disc pl-5 mb-4 space-y-1 text-gray-300">{children}</ul>,
        ol: ({ children }) => <ol className="list-decimal pl-5 mb-4 space-y-1 text-gray-300">{children}</ol>,
        li: ({ children }) => <li className="pl-1">{children}</li>,
        a: ({ href, children }) => (
          <a href={href} target="_blank" rel="noopener noreferrer" className="text-flutter-sky hover:underline hover:text-blue-400 transition-colors">
            {children}
          </a>
        ),
        blockquote: ({ children }) => (
          <blockquote className="border-l-4 border-flutter-blue pl-4 py-1 my-4 bg-gray-900/50 rounded-r text-gray-400 italic">
            {children}
          </blockquote>
        ),
      }}
    >
      {content}
    </ReactMarkdown>
  );
};

export default MarkdownRenderer;

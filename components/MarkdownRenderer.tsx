import React from 'react';

interface MarkdownRendererProps {
    content: string;
    className?: string;
}

interface ParseResult {
    type: 'heading' | 'paragraph' | 'list' | 'table' | 'code' | 'quote';
    content?: string;
    level?: number;
    items?: string[];
    rows?: string[][];
    language?: string;
}

const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({ content, className = '' }) => {
    const parseMarkdown = (text: string): ParseResult[] => {
        const lines = text.split('\n');
        const results: ParseResult[] = [];
        let i = 0;

        while (i < lines.length) {
            const line = lines[i].trim();

            // Skip empty lines
            if (!line) {
                i++;
                continue;
            }

            // Headings (# ## ### #### ##### ######)
            const headingMatch = line.match(/^(#{1,6})\s+(.+)$/);
            if (headingMatch) {
                results.push({
                    type: 'heading',
                    level: headingMatch[1].length,
                    content: headingMatch[2]
                });
                i++;
                continue;
            }

            // Tables (| col1 | col2 |)
            const tableRowMatch = line.match(/^\|(.+)\|$/);
            if (tableRowMatch) {
                const tableRows: string[][] = [];
                while (i < lines.length && tableRowMatch) {
                    const cells = tableRowMatch[1].split('|').map(cell => cell.trim()).filter(cell => cell);
                    tableRows.push(cells);
                    i++;
                    if (i < lines.length) {
                        const nextLine = lines[i].trim();
                        const nextTableMatch = nextLine.match(/^\|(.+)\|$/);
                        if (!nextTableMatch) {
                            i--;
                            break;
                        }
                    }
                }
                results.push({
                    type: 'table',
                    rows: tableRows
                });
                i++;
                continue;
            }

            // Lists (- item, * item, + item, or 1. item)
            const listMatch = line.match(/^(\*|-|\+|\d+\.)\s+(.+)$/);
            if (listMatch) {
                const listItems: string[] = [];
                while (i < lines.length && listMatch) {
                    listItems.push(listMatch[2]);
                    i++;
                    if (i < lines.length) {
                        const nextLine = lines[i].trim();
                        const nextListMatch = nextLine.match(/^(\*|-|\+|\d+\.)\s+(.+)$/);
                        if (!nextListMatch) {
                            i--;
                            break;
                        }
                    }
                }
                results.push({
                    type: 'list',
                    items: listItems
                });
                i++;
                continue;
            }

            // Code blocks (```language)
            const codeBlockMatch = line.match(/^```(\w+)?$/);
            if (codeBlockMatch) {
                const language = codeBlockMatch[1] || 'text';
                const codeLines: string[] = [];
                i++;
                while (i < lines.length && !lines[i].trim().match(/^```$/)) {
                    codeLines.push(lines[i]);
                    i++;
                }
                results.push({
                    type: 'code',
                    content: codeLines.join('\n'),
                    language
                });
                i++;
                continue;
            }

            // Block quotes (> quote)
            const quoteMatch = line.match(/^>\s+(.+)$/);
            if (quoteMatch) {
                const quoteLines: string[] = [quoteMatch[1]];
                i++;
                while (i < lines.length) {
                    const nextLine = lines[i].trim();
                    const nextQuoteMatch = nextLine.match(/^>\s+(.+)$/);
                    if (!nextQuoteMatch) {
                        i--;
                        break;
                    }
                    quoteLines.push(nextQuoteMatch[1]);
                    i++;
                }
                results.push({
                    type: 'quote',
                    content: quoteLines.join('\n')
                });
                i++;
                continue;
            }

            // Regular paragraphs (collect consecutive non-empty lines)
            const paragraphLines: string[] = [line];
            i++;
            while (i < lines.length) {
                const nextLine = lines[i].trim();
                if (!nextLine || nextLine.match(/^(#{1,6})\s+/) || nextLine.match(/^(\*|-|\+|\d+\.)\s+/) || nextLine.match(/^\|(.+)\|$/) || nextLine.match(/^```/)) {
                    break;
                }
                paragraphLines.push(nextLine);
                i++;
            }

            results.push({
                type: 'paragraph',
                content: paragraphLines.join(' ')
            });
        }

        return results;
    };

    const formatInlineMarkdown = (text: string): string => {
        // Bold **text** or __text__
        text = text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
        text = text.replace(/__(.*?)__/g, '<strong>$1</strong>');

        // Italic *text* or _text_
        text = text.replace(/\*(.*?)\*/g, '<em>$1</em>');
        text = text.replace(/_(.*?)_/g, '<em>$1</em>');

        // Inline code `code`
        text = text.replace(/`(.*?)`/g, '<code class="inline-code bg-[#0d9488]/20 text-[#0d9488] px-1 py-0.5 rounded text-xs font-mono">$1</code>');

        // Links [text](url)
        text = text.replace(/\[(.*?)\]\((.*?)\)/g, '<a href="$2" class="text-[#0d9488] hover:text-[#0f766e] underline" target="_blank" rel="noopener noreferrer">$1</a>');

        return text;
    };

    const renderParseResult = (result: ParseResult, index: number) => {
        switch (result.type) {
            case 'heading':
                if (result.level === 1) {
                    return (
                        <h1 key={index} className="text-2xl font-bold mb-3 mt-4 text-[#2dd4bf]" dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(result.content || '') }} />
                    );
                } else if (result.level === 2) {
                    return (
                        <h2 key={index} className="text-xl font-bold mb-3 mt-4 text-[#2dd4bf]" dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(result.content || '') }} />
                    );
                } else if (result.level === 3) {
                    return (
                        <h3 key={index} className="text-lg font-bold mb-3 mt-4 text-[#2dd4bf]" dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(result.content || '') }} />
                    );
                } else {
                    return (
                        <h4 key={index} className="text-base font-bold mb-3 mt-4 text-[#2dd4bf]" dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(result.content || '') }} />
                    );
                }

            case 'paragraph':
                return (
                    <p key={index} className="mb-3 leading-relaxed" dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(result.content || '') }} />
                );

            case 'list':
                if (result.items) {
                    return (
                        <ul key={index} className="mb-3 ml-6 space-y-1">
                            {result.items.map((item, itemIndex) => (
                                <li key={itemIndex} className="leading-relaxed" dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(item) }} />
                            ))}
                        </ul>
                    );
                }
                return null;

            case 'table':
                if (result.rows && result.rows.length > 0) {
                    return (
                        <div key={index} className="mb-4 overflow-x-auto">
                            <table className="min-w-full border border-[var(--border-color)] rounded-lg overflow-hidden">
                                <thead>
                                    <tr className="bg-[var(--bg-secondary)] border-b border-[var(--border-color)]">
                                        {result.rows[0].map((header, headerIndex) => (
                                            <th key={headerIndex} className="px-4 py-3 text-left text-sm font-semibold text-[var(--text-primary)] border-r border-[var(--border-color)] last:border-r-0" dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(header) }} />
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {result.rows.slice(1).map((row, rowIndex) => (
                                        <tr key={rowIndex} className="border-b border-[var(--border-color)] last:border-b-0 hover:bg-[var(--bg-secondary)]/50">
                                            {row.map((cell, cellIndex) => (
                                                <td key={cellIndex} className="px-4 py-3 text-sm text-[var(--text-primary)] border-r border-[var(--border-color)] last:border-r-0" dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(cell) }} />
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    );
                }
                return null;

            case 'code':
                return (
                    <div key={index} className="mb-4">
                        {result.language && (
                            <div className="bg-[var(--bg-secondary)] px-3 py-1 text-xs text-[var(--text-secondary)] border border-[var(--border-color)] border-b-0 rounded-t-lg">
                                {result.language}
                            </div>
                        )}
                        <pre className={`${result.language ? 'rounded-b-lg' : 'rounded-lg'} bg-[#1e293b] text-[#e2e8f0] p-4 overflow-x-auto text-sm border border-[var(--border-color)]`}>
                            <code>{result.content}</code>
                        </pre>
                    </div>
                );

            case 'quote':
                return (
                    <blockquote key={index} className="border-l-4 border-[#0d9488] pl-4 py-2 mb-3 bg-[var(--bg-secondary)]/30 rounded-r-lg italic">
                        <div dangerouslySetInnerHTML={{ __html: formatInlineMarkdown(result.content || '') }} />
                    </blockquote>
                );

            default:
                return null;
        }
    };

    const parseResults = parseMarkdown(content);

    return (
        <div className={`markdown-renderer ${className}`}>
            <style>{`
                .markdown-renderer h1,
                .markdown-renderer h2,
                .markdown-renderer h3,
                .markdown-renderer h4 {
                    margin-top: 0.75rem;
                    margin-bottom: 0.75rem;
                    font-weight: bold;
                }

                .markdown-renderer p {
                    margin-bottom: 0.75rem;
                    line-height: 1.6;
                }

                .markdown-renderer ul,
                .markdown-renderer ol {
                    margin-bottom: 0.75rem;
                    padding-left: 1rem;
                }

                .markdown-renderer li {
                    margin-bottom: 0.25rem;
                    line-height: 1.5;
                }

                .markdown-renderer table {
                    margin-bottom: 1rem;
                    width: 100%;
                    overflow: hidden;
                    border-radius: 0.5rem;
                }

                .markdown-renderer table th,
                .markdown-renderer table td {
                    padding: 0.75rem;
                    text-align: left;
                    border-right: 1px solid var(--border-color);
                }

                .markdown-renderer table th:last-child,
                .markdown-renderer table td:last-child {
                    border-right: none;
                }

                .markdown-renderer pre {
                    margin-bottom: 1rem;
                    border-radius: 0.5rem;
                    overflow-x: auto;
                }

                .markdown-renderer blockquote {
                    margin: 0.75rem 0;
                    padding: 0.5rem 1rem;
                    border-left: 4px solid #0d9488;
                    background-color: rgba(var(--bg-secondary-rgb, 0.3));
                    border-radius: 0 0.5rem 0.5rem 0;
                    font-style: italic;
                }

                .markdown-renderer strong {
                    font-weight: 600;
                    color: var(--text-primary);
                }

                .markdown-renderer em {
                    font-style: italic;
                }

                .markdown-renderer code.inline-code {
                    background-color: rgba(13, 148, 136, 0.2);
                    color: #0d9488;
                    padding: 0.125rem 0.25rem;
                    border-radius: 0.25rem;
                    font-size: 0.75rem;
                    font-family: 'SF Mono', 'Monaco', 'Inconsolata', 'Roboto Mono', monospace;
                }

                .markdown-renderer a {
                    color: #0d9488;
                    text-decoration: underline;
                }

                .markdown-renderer a:hover {
                    color: #0f766e;
                }
            `}</style>
            {parseResults.map((result, index) => renderParseResult(result, index))}
        </div>
    );
};

export default MarkdownRenderer;
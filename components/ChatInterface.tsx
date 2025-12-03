
import React, { useState, useRef, useEffect, useMemo } from 'react';
import { SendIcon, BotIcon, UserIcon, FileIcon, FolderIcon, DownloadIcon, ClockIcon, TimerIcon, ArchiveIcon } from './icons.tsx';
import { Collections, ChatMessage } from '../types.ts';

declare const jspdf: any;
declare const docx: any;
declare const marked: any;
declare const DOMPurify: any;


interface ChatInterfaceProps {
  onSendMessage: (prompt: string, model: string, contextFiles: File[]) => void;
  chatHistory: ChatMessage[];
  isLoading: boolean;
  collections: Collections;
  selectedFiles: File[];
}

const DownloadChatButtons: React.FC<{ onDownload: (format: 'txt' | 'pdf' | 'docx') => void; disabled: boolean; }> = ({ onDownload, disabled }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [dropdownRef]);

  const handleDownloadClick = (format: 'txt' | 'pdf' | 'docx') => {
    onDownload(format);
    setIsOpen(false);
  };

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      <div>
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          disabled={disabled}
          className="inline-flex items-center justify-center rounded-md p-2 bg-gray-700/50 text-gray-300 hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-blue-500 transition-colors"
          aria-expanded={isOpen}
          aria-haspopup="true"
        >
          <DownloadIcon className="w-5 h-5" />
        </button>
      </div>

      {isOpen && (
        <div
          className="origin-top-right absolute right-0 mt-2 w-56 rounded-md shadow-lg bg-gray-700 ring-1 ring-black ring-opacity-5 focus:outline-none z-10"
          role="menu"
          aria-orientation="vertical"
          aria-labelledby="menu-button"
        >
          <div className="py-1" role="none">
            <a href="#" onClick={(e) => { e.preventDefault(); handleDownloadClick('txt'); }} className="text-gray-200 hover:bg-gray-600 block px-4 py-2 text-sm" role="menuitem">As Text file (.txt)</a>
            <a href="#" onClick={(e) => { e.preventDefault(); handleDownloadClick('pdf'); }} className="text-gray-200 hover:bg-gray-600 block px-4 py-2 text-sm" role="menuitem">As PDF document (.pdf)</a>
            <a href="#" onClick={(e) => { e.preventDefault(); handleDownloadClick('docx'); }} className="text-gray-200 hover:bg-gray-600 block px-4 py-2 text-sm" role="menuitem">As Word document (.docx)</a>
          </div>
        </div>
      )}
    </div>
  );
};

const MarkdownRenderer: React.FC<{ content: string }> = ({ content }) => {
    const sanitizedHtml = useMemo(() => {
        if (typeof marked === 'undefined' || typeof DOMPurify === 'undefined') {
            return content; // Fallback if libraries aren't loaded
        }
        
        // Configure marked to handle line breaks correctly
        marked.use({
            breaks: true,
            gfm: true,
        });

        const rawHtml = marked.parse(content);
        return DOMPurify.sanitize(rawHtml);
    }, [content]);

    if (typeof marked === 'undefined') {
        return <div className="whitespace-pre-wrap">{content}</div>;
    }

    return (
        <div 
            className="
                prose prose-invert max-w-none text-gray-200 text-sm leading-relaxed
                
                /* Headings */
                [&>h1]:text-2xl [&>h1]:font-bold [&>h1]:mb-4 [&>h1]:mt-6 [&>h1]:text-blue-300 [&>h1]:border-b [&>h1]:border-gray-700 [&>h1]:pb-2
                [&>h2]:text-xl [&>h2]:font-bold [&>h2]:mb-3 [&>h2]:mt-5 [&>h2]:text-blue-200
                [&>h3]:text-lg [&>h3]:font-bold [&>h3]:mb-2 [&>h3]:mt-4 [&>h3]:text-blue-100
                [&>h4]:font-bold [&>h4]:mt-3 [&>h4]:text-gray-100
                
                /* Paragraphs */
                [&>p]:mb-3 last:[&>p]:mb-0
                
                /* Lists */
                [&>ul]:list-disc [&>ul]:pl-5 [&>ul]:mb-3 [&>ul]:space-y-1
                [&>ol]:list-decimal [&>ol]:pl-5 [&>ol]:mb-3 [&>ol]:space-y-1
                [&>li]:text-gray-300
                [&>li>p]:mb-1
                
                /* Tables */
                [&>table]:w-full [&>table]:mb-6 [&>table]:mt-2 [&>table]:border-collapse [&>table]:rounded-lg [&>table]:overflow-hidden [&>table]:shadow-lg
                [&>thead]:bg-gray-800 
                [&>tbody]:bg-gray-700/30
                [&>tbody_tr]:border-b [&>tbody_tr]:border-gray-600/50 last:[&>tbody_tr]:border-0
                [&>th]:px-4 [&>th]:py-3 [&>th]:text-left [&>th]:text-xs [&>th]:font-bold [&>th]:uppercase [&>th]:tracking-wider [&>th]:text-blue-300 [&>th]:bg-gray-800
                [&>td]:px-4 [&>td]:py-3 [&>td]:text-sm [&>td]:text-gray-200
                
                /* Blockquotes */
                [&>blockquote]:border-l-4 [&>blockquote]:border-blue-500 [&>blockquote]:pl-4 [&>blockquote]:italic [&>blockquote]:bg-gray-800/50 [&>blockquote]:py-3 [&>blockquote]:pr-4 [&>blockquote]:rounded-r-md [&>blockquote]:my-4
                
                /* Code Blocks */
                [&>pre]:bg-gray-900 [&>pre]:p-4 [&>pre]:rounded-lg [&>pre]:overflow-x-auto [&>pre]:my-4 [&>pre]:border [&>pre]:border-gray-700 [&>pre]:shadow-inner
                [&>pre>code]:bg-transparent [&>pre>code]:p-0 [&>pre>code]:text-blue-100 [&>pre>code]:font-mono
                
                /* Inline Code (File highlights) */
                [&_:not(pre)>code]:bg-blue-900/40 [&_:not(pre)>code]:text-blue-200 [&_:not(pre)>code]:px-1.5 [&_:not(pre)>code]:py-0.5 [&_:not(pre)>code]:rounded [&_:not(pre)>code]:font-mono [&_:not(pre)>code]:text-xs [&_:not(pre)>code]:border [&_:not(pre)>code]:border-blue-700/50
                
                /* Links */
                [&>a]:text-blue-400 [&>a]:underline hover:[&>a]:text-blue-300 transition-colors
                
                /* Horizontal Rules */
                [&>hr]:border-gray-600 [&>hr]:my-6
            "
            dangerouslySetInnerHTML={{ __html: sanitizedHtml }}
        />
    );
};


const ChatInterface: React.FC<ChatInterfaceProps> = ({ onSendMessage, chatHistory, isLoading, collections, selectedFiles }) => {
  const [prompt, setPrompt] = useState('');
  const [selectedModel, setSelectedModel] = useState('gemini-2.5-flash');
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatHistory, isLoading]); // Scroll on loading state change too
  
  const hasFiles = Object.values(collections).some((c: File[]) => c.length > 0);
  
  const handleSendMessage = () => {
    if (prompt.trim() && !isLoading && hasFiles) {
        let contextFiles = selectedFiles;
        
        // If no specific context is selected, default to all files.
        if (contextFiles.length === 0) {
            contextFiles = Object.values(collections).flat() as File[];
        }

        onSendMessage(prompt, selectedModel, contextFiles);
        setPrompt('');
    }
  };
  
    const formatChatAsText = (): string => {
        let content = "CHAT HISTORY EXPORT\n";
        content += `Exported on: ${new Date().toLocaleString()}\n`;
        content += "========================================\n\n";

        content += chatHistory.map(msg => {
            const time = `[${msg.timestamp ? new Date(msg.timestamp).toLocaleString() : 'N/A'}]`;
            const role = msg.role === 'user' ? 'You' : 'Model';
            
            // Basic cleanup for text export - removing markdown bold/italic markers roughly
            const cleanContent = msg.content.replace(/\*\*/g, '').replace(/__/g, '').replace(/`/g, '');

            let messageContent = `${time} ${role}:\n`;

            if (msg.role === 'user' && msg.contextFiles && msg.contextFiles.length > 0) {
                messageContent += `  Context Provided: ${msg.contextFiles.map(f => f.name).join(', ')}\n`;
            }
            messageContent += `${cleanContent}`;
            
            return messageContent;
        }).join('\n\n' + '-'.repeat(40) + '\n\n');

        return content;
    };

    const handleDownload = (format: 'txt' | 'pdf' | 'docx') => {
        const filename = `Chat_History_${new Date().toISOString().slice(0, 10)}`;

        if (format === 'txt') {
            const textContent = formatChatAsText();
            const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${filename}.txt`;
            a.click();
            URL.revokeObjectURL(url);
        } else if (format === 'pdf') {
            const { jsPDF } = jspdf;
            const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });
            let y = 20;
            const margin = 15;
            const pageWidth = doc.internal.pageSize.getWidth();
            const maxLineWidth = pageWidth - (margin * 2);

            // Set global line height factor to 1.5
            doc.setLineHeightFactor(1.5);

            const checkPageBreak = (heightNeeded: number) => {
                if (y + heightNeeded > 280) {
                    doc.addPage();
                    y = 20;
                    return true;
                }
                return false;
            };

            doc.setFontSize(18);
            doc.text('Chat History', margin, y);
            y += 10;
            doc.setFontSize(10);
            doc.setTextColor(100);
            doc.text(`Exported on: ${new Date().toLocaleString()}`, margin, y);
            y += 15;

            chatHistory.forEach(msg => {
                const isUser = msg.role === 'user';
                const time = msg.timestamp ? `[${new Date(msg.timestamp).toLocaleTimeString()}]` : '';
                const role = isUser ? 'You' : 'Model';
                const headerColor = isUser ? [0, 82, 163] : [22, 163, 74]; // Blue / Green

                checkPageBreak(20);

                // Message Header
                doc.setFont('helvetica', 'bold');
                doc.setTextColor(headerColor[0], headerColor[1], headerColor[2]);
                doc.text(`${time} ${role}`, margin, y);
                y += 8;

                // Context Files (User)
                if (isUser && msg.contextFiles && msg.contextFiles.length > 0) {
                     doc.setFont('helvetica', 'italic');
                     doc.setTextColor(128, 128, 128);
                     doc.setFontSize(8);
                     const contextText = `Context: ${msg.contextFiles.map(f => f.name).join(', ')}`;
                     // context info doesn't need to be justified, keep it simple
                     const splitContext = doc.splitTextToSize(contextText, maxLineWidth);
                     doc.text(splitContext, margin, y);
                     y += (splitContext.length * 4) + 2;
                }

                // Content
                doc.setFont('helvetica', 'normal');
                doc.setTextColor(0, 0, 0);
                doc.setFontSize(10);

                // Parse markdown structure for PDF
                const tokens = marked.lexer(msg.content);

                tokens.forEach((token: any) => {
                    if (token.type === 'paragraph' || token.type === 'text') {
                        // Strip markdown symbols and replace newlines with spaces for clean justification
                        const text = token.text.replace(/\*\*/g, '').replace(/`/g, '').replace(/\n/g, ' '); 
                        
                        // Calculate dimensions for text wrapping
                        const dim = doc.getTextDimensions(text, { maxWidth: maxLineWidth });
                        const height = dim.h;
                        
                        checkPageBreak(height);
                        
                        // Justified text
                        doc.text(text, margin, y, { maxWidth: maxLineWidth, align: 'justify' });
                        y += height + 5;
                    } 
                    else if (token.type === 'list') {
                        token.items.forEach((item: any) => {
                            const text = item.text.replace(/\*\*/g, '').replace(/\n/g, ' ');
                            const indent = 6;
                            const textWidth = maxLineWidth - indent;
                            
                            const dim = doc.getTextDimensions(text, { maxWidth: textWidth });
                            const height = dim.h;
                            
                            checkPageBreak(height);
                            
                            doc.text("•", margin, y);
                            doc.text(text, margin + indent, y, { maxWidth: textWidth, align: 'justify' });
                            y += height + 3;
                        });
                        y += 3;
                    }
                    else if (token.type === 'heading') {
                        const text = token.text.replace(/\*\*/g, '');
                        checkPageBreak(15);
                        doc.setFont('helvetica', 'bold');
                        doc.setFontSize(12);
                        doc.text(text, margin, y + 2); // Headers remain left-aligned
                        y += 10;
                        doc.setFont('helvetica', 'normal');
                        doc.setFontSize(10);
                    }
                    else if (token.type === 'table') {
                        // Use jspdf-autotable for tables
                        const headers = token.header.map((h: any) => h.text);
                        const body = token.rows.map((row: any) => row.map((cell: any) => cell.text));
                        
                        doc.autoTable({
                            startY: y,
                            head: [headers],
                            body: body,
                            margin: { left: margin, right: margin },
                            theme: 'grid',
                            headStyles: { fillColor: [55, 65, 81] }, // Gray-800 like
                            styles: { fontSize: 9, cellPadding: 3 },
                            didDrawPage: (data: any) => {
                                // Update y position after table drawn across pages
                                y = data.cursor.y; 
                            }
                        });
                        y = doc.lastAutoTable.finalY + 10;
                    }
                    else if (token.type === 'code') {
                         const lines = doc.splitTextToSize(token.text, maxLineWidth - 10);
                         checkPageBreak(lines.length * 5 + 10);
                         doc.setFillColor(245, 245, 245);
                         doc.rect(margin, y, maxLineWidth, (lines.length * 5) + 6, 'F');
                         doc.setFont('courier', 'normal');
                         doc.text(lines, margin + 2, y + 4);
                         doc.setFont('helvetica', 'normal');
                         y += (lines.length * 5) + 10;
                    }
                });

                y += 10; // Spacing between messages
            });
            
             // Add page numbers
            const pageCount = doc.internal.getNumberOfPages();
            for(let i = 1; i <= pageCount; i++) {
                doc.setPage(i);
                doc.setFontSize(8);
                doc.setTextColor(150);
                doc.text(`Page ${i} of ${pageCount}`, pageWidth / 2, 287, { align: 'center' });
            }

            doc.save(`${filename}.pdf`);

        } else if (format === 'docx') {
            const { Document, Packer, Paragraph, TextRun, HeadingLevel, ShadingType, Table, TableRow, TableCell, WidthType, BorderStyle, AlignmentType } = docx;

            const children: any[] = [
                new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("Chat History")] }),
                new Paragraph({ children: [new TextRun({ text: `Exported on: ${new Date().toLocaleString()}`, italics: true, color: "888888" })] }),
                new Paragraph({ text: "" }),
            ];

            const parseStyledTextForDocx = (text: string) => {
                // Simple parser for bold (**text**) and inline code (`text`)
                const parts = text.split(/(\*\*.*?\*\*|`.*?`)/g);
                return parts.map(part => {
                    if (part.startsWith('**') && part.endsWith('**')) {
                        return new TextRun({ text: part.slice(2, -2), bold: true });
                    }
                    if (part.startsWith('`') && part.endsWith('`')) {
                         return new TextRun({ text: part.slice(1, -1), font: "Courier New", color: "333333", shading: { fill: "EEEEEE", type: ShadingType.CLEAR } });
                    }
                    return new TextRun({ text: part });
                });
            };

            chatHistory.forEach(msg => {
                const isUser = msg.role === 'user';
                const time = `[${msg.timestamp ? new Date(msg.timestamp).toLocaleTimeString() : ''}]`;
                const role = isUser ? 'You' : 'Model';
                
                // Message Header
                children.push(new Paragraph({
                    children: [
                        new TextRun({ text: `${role} `, bold: true, size: 24, color: isUser ? "2563EB" : "16A34A" }), // Blue / Green
                        new TextRun({ text: `${time}`, color: "888888", size: 16 })
                    ],
                    spacing: { before: 200, after: 100 }
                }));

                if (isUser && msg.contextFiles && msg.contextFiles.length > 0) {
                     children.push(new Paragraph({ 
                         children: [
                             new TextRun({ text: "Context: ", bold: true, italics: true, size: 16, color: "666666" }),
                             new TextRun({ text: msg.contextFiles.map(f => f.name).join(', '), italics: true, size: 16, color: "666666" })
                         ],
                         spacing: { after: 100 }
                    }));
                }
                
                // Parse markdown for Docx
                const tokens = marked.lexer(msg.content);

                tokens.forEach((token: any) => {
                    if (token.type === 'paragraph') {
                        children.push(new Paragraph({
                            children: parseStyledTextForDocx(token.text),
                            alignment: AlignmentType.JUSTIFIED,
                            spacing: { line: 360, after: 200 } // 1.5 spacing (360) and some space after
                        }));
                    }
                    else if (token.type === 'heading') {
                        let headingLevel = HeadingLevel.HEADING_2;
                        if (token.depth === 1) headingLevel = HeadingLevel.HEADING_2;
                        if (token.depth === 2) headingLevel = HeadingLevel.HEADING_3;
                        if (token.depth === 3) headingLevel = HeadingLevel.HEADING_4;

                        children.push(new Paragraph({
                            heading: headingLevel,
                            children: [new TextRun({ text: token.text })],
                            spacing: { before: 240, after: 120 }
                        }));
                    }
                    else if (token.type === 'list') {
                        token.items.forEach((item: any) => {
                             children.push(new Paragraph({
                                children: parseStyledTextForDocx(item.text),
                                bullet: { level: 0 },
                                alignment: AlignmentType.JUSTIFIED,
                                spacing: { line: 360, after: 100 } // 1.5 spacing (360)
                            }));
                        });
                    }
                    else if (token.type === 'code') {
                         children.push(new Paragraph({
                             children: [new TextRun({ text: token.text, font: "Courier New" })],
                             shading: { fill: "F5F5F5", type: ShadingType.CLEAR },
                             border: {
                                 top: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" },
                                 bottom: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" },
                                 left: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" },
                                 right: { style: BorderStyle.SINGLE, size: 1, color: "CCCCCC" },
                             },
                             indent: { left: 360, right: 360 },
                             spacing: { before: 120, after: 120 }
                         }));
                    }
                    else if (token.type === 'table') {
                         const headerRow = new TableRow({
                             children: token.header.map((h: any) => new TableCell({
                                 children: [new Paragraph({ children: [new TextRun({ text: h.text, bold: true })] })],
                                 shading: { fill: "E0E0E0", type: ShadingType.CLEAR },
                             })),
                             tableHeader: true
                         });

                         const bodyRows = token.rows.map((row: any) => new TableRow({
                             children: row.map((cell: any) => new TableCell({
                                 children: [new Paragraph({ children: parseStyledTextForDocx(cell.text) })]
                             }))
                         }));

                         children.push(new Table({
                             rows: [headerRow, ...bodyRows],
                             width: { size: 100, type: WidthType.PERCENTAGE },
                         }));
                         children.push(new Paragraph({ text: "" })); // Spacing after table
                    }
                });

                children.push(new Paragraph({ 
                    border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: "E0E0E0" } },
                    spacing: { after: 240 } 
                }));
            });

            const doc = new Document({ sections: [{ children }] });

            Packer.toBlob(doc).then((blob: Blob) => {
                const url = URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${filename}.docx`;
                a.click();
                URL.revokeObjectURL(url);
            });
        }
    };

  const groupedSelectedFiles: Record<string, File[]> = selectedFiles.reduce((acc, file) => {
    for (const [collectionName, filesInCollection] of Object.entries(collections)) {
      if ((filesInCollection as File[]).includes(file)) {
        if (!acc[collectionName]) {
          acc[collectionName] = [];
        }
        acc[collectionName].push(file);
        break; 
      }
    }
    return acc;
  }, {} as Record<string, File[]>);


  return (
    <div className="bg-gray-800 rounded-lg shadow-2xl p-6 flex flex-col h-full max-h-[1000px]">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-bold text-gray-200">Ask a Follow-up Question</h2>
          <DownloadChatButtons onDownload={handleDownload} disabled={chatHistory.length === 0} />
        </div>
      
        <div ref={chatContainerRef} className="flex-grow overflow-y-auto pr-2 mb-4 space-y-6 scroll-smooth">
            {chatHistory.length === 0 && !hasFiles && (
                <div className="flex flex-col items-center justify-center h-full text-gray-500">
                  <ArchiveIcon className="w-12 h-12 mb-4" />
                  <p className="text-lg font-semibold">Knowledge Base is Empty</p>
                  <p className="text-center text-sm mt-2">Please add files to a collection to begin analyzing and chatting about your documents.</p>
                </div>
            )}
            {chatHistory.map((msg, index) => (
              <div key={index} className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'} w-full`}>
                <div className={`flex items-start gap-3 max-w-full ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                    {msg.role === 'model' && <BotIcon className="w-6 h-6 text-blue-400 flex-shrink-0 mt-1" />}
                    <div className={`px-4 py-3 rounded-xl max-w-[95%] sm:max-w-[85%] shadow-md ${
                        msg.role === 'user' 
                            ? 'bg-blue-600 text-white' 
                            : 'bg-gray-700 text-gray-200 w-full'
                        }`}
                    >
                        {msg.role === 'user' && msg.contextFiles && msg.contextFiles.length > 0 && (
                          <div className="mb-3 border-b border-blue-500/50 pb-2">
                            <h4 className="text-xs font-semibold text-blue-200 mb-1.5 flex items-center">
                              <ArchiveIcon className="w-4 h-4 mr-2" />
                              Context Provided
                            </h4>
                            <ul className="text-xs text-blue-200 max-h-24 overflow-y-auto pr-1 space-y-1">
                              {msg.contextFiles.map((file) => (
                                <li key={file.name + file.size} className="flex items-center">
                                  <FileIcon className="w-3 h-3 mr-1.5 flex-shrink-0" />
                                  <span className="truncate">{file.name}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        
                        {msg.role === 'model' ? (
                             <MarkdownRenderer content={msg.content} />
                        ) : (
                             <div className="whitespace-pre-wrap font-sans text-sm leading-relaxed">{msg.content}</div>
                        )}
                    </div>
                    {msg.role === 'user' && <UserIcon className="w-6 h-6 text-gray-300 flex-shrink-0 mt-1" />}
                </div>
                 <div className="text-xs text-gray-500 mt-1.5 px-1 flex items-center gap-3">
                    {msg.timestamp && (
                        <span className="flex items-center gap-1">
                            <ClockIcon className="w-3 h-3" />
                            {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                    )}
                    {msg.role === 'model' && typeof msg.duration === 'number' && (
                        <span className="flex items-center gap-1">
                            <TimerIcon className="w-3 h-3" />
                            <span>{(msg.duration / 1000).toFixed(2)}s</span>
                        </span>
                    )}
                </div>
              </div>
            ))}
            {isLoading && (chatHistory.length === 0 || chatHistory[chatHistory.length-1].role === 'user') && (
                <div className="flex items-start gap-3">
                    <BotIcon className="w-6 h-6 text-blue-400 flex-shrink-0 mt-1" />
                    <div className="px-4 py-2 rounded-lg bg-gray-700 shadow-md">
                        <div className="flex items-center space-x-2">
                           <span className="h-2 w-2 bg-blue-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                           <span className="h-2 w-2 bg-blue-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                           <span className="h-2 w-2 bg-blue-400 rounded-full animate-bounce"></span>
                        </div>
                    </div>
                </div>
            )}
        </div>

        <div className="border-t border-gray-700 pt-4 mt-auto">
            {hasFiles && (
                <div className="mb-4">
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                        Active Context
                    </label>
                    <div className="bg-gray-900/50 p-3 rounded-md max-h-40 overflow-y-auto border border-gray-700">
                        {selectedFiles.length === 0 ? (
                            <p className="text-sm text-gray-500 italic">Using all files in Knowledge Base as context.</p>
                        ) : (
                            <div className="space-y-2">
                                {Object.entries(groupedSelectedFiles).map(([collectionName, files]) => (
                                    <div key={collectionName}>
                                        <div className="flex items-center text-sm font-semibold text-gray-300">
                                            <FolderIcon className="w-4 h-4 mr-2 text-blue-300 flex-shrink-0"/>
                                            <span className="truncate">{collectionName}</span>
                                        </div>
                                        <ul className="pl-6 mt-1 space-y-1">
                                            {files.map(file => (
                                                <li key={file.name + file.size} className="flex items-center text-xs text-gray-400">
                                                    <FileIcon className="w-3 h-3 mr-2 flex-shrink-0"/>
                                                    <span className="truncate">{file.name}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
            
            <div className="flex items-start gap-2">
                <div className="flex-grow">
                    <textarea 
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSendMessage();
                            }
                        }}
                        placeholder={hasFiles ? "Ask about the documents..." : "Upload documents to the Knowledge Base to start chatting."}
                        className="w-full bg-gray-700 text-gray-200 rounded-lg p-3 resize-none border border-transparent focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-700/50 disabled:cursor-not-allowed shadow-inner"
                        rows={3}
                        disabled={!hasFiles}
                    />
                     <div className="mt-2 flex justify-between items-center">
                         <div className="flex items-center">
                            <label htmlFor="model-select" className="text-xs text-gray-400 mr-2">Model:</label>
                            <select
                                id="model-select"
                                value={selectedModel}
                                onChange={(e) => setSelectedModel(e.target.value)}
                                className="bg-gray-700 text-gray-200 text-xs rounded-md p-1 border border-gray-600 focus:outline-none focus:ring-1 focus:ring-blue-500 disabled:opacity-50"
                                disabled={!hasFiles}
                            >
                                <option value="gemini-2.5-flash">Gemini 2.5 Flash</option>
                                <option value="gemini-2.5-pro">Gemini 2.5 Pro</option>
                            </select>
                        </div>
                        <span className="text-xs text-gray-500">Press Enter to send, Shift+Enter for new line</span>
                    </div>
                </div>
                <button 
                    onClick={handleSendMessage} 
                    disabled={isLoading || !prompt.trim() || !hasFiles}
                    className="bg-blue-600 text-white p-3 rounded-lg shadow-lg hover:bg-blue-700 disabled:bg-gray-600 disabled:text-gray-400 disabled:cursor-not-allowed transition-all duration-300 transform hover:scale-105 disabled:scale-100 flex-shrink-0 h-[50px] w-[50px] flex items-center justify-center"
                >
                    <SendIcon className="w-5 h-5" />
                </button>
            </div>
        </div>
    </div>
  );
};

export default ChatInterface;

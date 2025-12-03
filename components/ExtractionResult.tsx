
import React, { useState, useRef, useEffect } from 'react';
import { ExtractedData, Agreement, CrossReference } from '../types.ts';
import { UsersIcon, LinkIcon, DownloadIcon } from './icons.tsx';

declare const jspdf: any;
declare const docx: any;

interface ExtractionResultProps {
  data: ExtractedData;
}

const DownloadButtons: React.FC<{ onDownload: (format: 'txt' | 'pdf' | 'docx') => void }> = ({ onDownload }) => {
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
          className="inline-flex items-center justify-center w-full rounded-md border border-transparent shadow-sm px-4 py-2 bg-blue-600 text-sm font-medium text-white hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 focus:ring-blue-500 transition-colors"
          id="menu-button"
          aria-expanded="true"
          aria-haspopup="true"
        >
          <DownloadIcon className="w-5 h-5 mr-2" />
          Download Report
          <svg className="-mr-1 ml-2 h-5 w-5" xmlns="http://www.w.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
          </svg>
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
            <a href="#" onClick={(e) => { e.preventDefault(); handleDownloadClick('txt'); }} className="text-gray-200 hover:bg-gray-600 block px-4 py-2 text-sm" role="menuitem" id="menu-item-0">As Text file (.txt)</a>
            <a href="#" onClick={(e) => { e.preventDefault(); handleDownloadClick('pdf'); }} className="text-gray-200 hover:bg-gray-600 block px-4 py-2 text-sm" role="menuitem" id="menu-item-1">As PDF document (.pdf)</a>
            <a href="#" onClick={(e) => { e.preventDefault(); handleDownloadClick('docx'); }} className="text-gray-200 hover:bg-gray-600 block px-4 py-2 text-sm" role="menuitem" id="menu-item-2">As Word document (.docx)</a>
          </div>
        </div>
      )}
    </div>
  );
};

const InfoCard: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="bg-gray-700/50 rounded-lg p-4 mb-4">
    <h3 className="text-sm font-semibold text-blue-300 mb-2 uppercase tracking-wider">{title}</h3>
    <div className="text-gray-200">{children}</div>
  </div>
);

const SignatoriesTable: React.FC<{ agreements: Agreement[] }> = ({ agreements }) => {
  const signatoryToParties = new Map<string, Set<string>>();
  agreements.forEach(agreement => {
    agreement.signatories.forEach(signatory => {
      if (!signatoryToParties.has(signatory.name)) {
        signatoryToParties.set(signatory.name, new Set<string>());
      }
      signatoryToParties.get(signatory.name)!.add(signatory.onBehalfOf);
    });
  });

  const isConsistent = (signatoryName: string): boolean => {
    return signatoryToParties.get(signatoryName)?.size === 1;
  };

  const allSignatories = agreements.flatMap(agreement =>
    agreement.signatories.map(signatory => ({
      ...signatory,
      agreementName: agreement.agreementName,
    }))
  );

  return (
      <div className="mt-6">
        <h3 className="text-lg font-bold text-blue-300 mb-3 uppercase tracking-wider flex items-center">
            <UsersIcon className="w-5 h-5 mr-2" />
            Signatories Analysis
        </h3>
        <div className="overflow-x-auto bg-gray-700/50 rounded-lg">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-900/50 text-xs text-gray-300 uppercase">
              <tr>
                <th className="px-4 py-3">Agreement</th>
                <th className="px-4 py-3">Signatory</th>
                <th className="px-4 py-3">Signing On Behalf Of</th>
                <th className="px-4 py-3">Consistency</th>
              </tr>
            </thead>
            <tbody>
              {allSignatories.map((sig, index) => (
                <tr key={index} className="border-b border-gray-700 last:border-b-0">
                  <td className="px-4 py-3 font-medium">{sig.agreementName}</td>
                  <td className="px-4 py-3">{sig.name}</td>
                  <td className="px-4 py-3">{sig.onBehalfOf}</td>
                  <td className="px-4 py-3">
                    {isConsistent(sig.name) ? (
                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-900/50 text-green-300">
                            Consistent
                        </span>
                    ) : (
                        <span className="px-2 py-1 text-xs font-medium rounded-full bg-red-900/50 text-red-300">
                            Inconsistent
                        </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
  );
};

const CrossReferencesTable: React.FC<{ crossReferences: CrossReference[] }> = ({ crossReferences }) => (
    <div className="mt-6">
        <h3 className="text-lg font-bold text-blue-300 mb-3 uppercase tracking-wider flex items-center">
            <LinkIcon className="w-5 h-5 mr-2" />
            Cross-References
        </h3>
        <div className="overflow-x-auto bg-gray-700/50 rounded-lg">
            <table className="w-full text-left text-sm">
                <thead className="bg-gray-900/50 text-xs text-gray-300 uppercase">
                    <tr>
                        <th className="px-4 py-3">Source Agreement</th>
                        <th className="px-4 py-3">Source Clause</th>
                        <th className="px-4 py-3">Referenced Agreement</th>
                        <th className="px-4 py-3">Description</th>
                    </tr>
                </thead>
                <tbody>
                    {crossReferences.map((ref, index) => (
                        <tr key={index} className="border-b border-gray-700 last:border-b-0">
                            <td className="px-4 py-3 font-medium">{ref.sourceAgreement}</td>
                            <td className="px-4 py-3">{ref.sourceClause}</td>
                            <td className="px-4 py-3">{ref.referencedAgreement}</td>
                            <td className="px-4 py-3 text-gray-300">{ref.description}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
);


const ExtractionResult: React.FC<ExtractionResultProps> = ({ data }) => {
  
  const formatDataAsText = (): string => {
    let content = `LEGAL DOCUMENT ANALYSIS REPORT\n`;
    content += `==================================\n\n`;

    content += `CASE DETAILS\n`;
    content += `----------------------------------\n`;
    content += `Court Name: ${data.courtName}\n`;
    content += `Suit Number: ${data.suitNumber}\n\n`;

    content += `PARTIES\n`;
    content += `----------------------------------\n`;
    content += `Plaintiffs:\n`;
    data.plaintiffs.forEach(p => content += `  * ${p}\n`);
    content += `\nDefendants:\n`;
    data.defendants.forEach(d => content += `  * ${d}\n`);
    content += `\n`;

    content += `DOCUMENT INDEX\n`;
    content += `----------------------------------\n`;
    data.documentIndex.forEach(item => {
        content += `* No: ${item.no}\n  Date: ${item.date}\n  Document: ${item.document}\n  Pages: ${item.pages}\n\n`;
    });

    if (data.agreements && data.agreements.length > 0) {
        content += `AGREEMENTS & SIGNATORIES\n`;
        content += `----------------------------------\n`;
        data.agreements.forEach(agreement => {
            content += `${agreement.agreementName}:\n`;
            agreement.signatories.forEach(sig => {
                content += `  - Signatory: ${sig.name}\n    On behalf of: ${sig.onBehalfOf}\n`;
            });
            content += `\n`;
        });
    }
    
    if (data.crossReferences && data.crossReferences.length > 0) {
        content += `CROSS-REFERENCES\n`;
        content += `----------------------------------\n`;
        data.crossReferences.forEach(ref => {
            content += `* Source: ${ref.sourceAgreement} (Clause: ${ref.sourceClause})\n`;
            content += `  Referenced: ${ref.referencedAgreement}\n`;
            content += `  Description: ${ref.description}\n\n`;
        });
    }

    return content;
  };
  
  const handleDownload = (format: 'txt' | 'pdf' | 'docx') => {
    const filename = `Legal_Analysis_${(data.suitNumber || 'report').replace(/\W/g, '_')}`;
    const { Document, Packer, Paragraph, TextRun, HeadingLevel, Table, TableCell, TableRow, WidthType, ShadingType, VerticalAlign } = docx;


    if (format === 'txt') {
      const textContent = formatDataAsText();
      const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${filename}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } else if (format === 'pdf') {
        const { jsPDF } = jspdf;
        const doc = new jsPDF({ orientation: 'p', unit: 'mm', format: 'a4' });
        let y = 20;
        const margin = 15;
        const pageWidth = doc.internal.pageSize.getWidth();

        const addText = (text: string, size: number, style: 'bold' | 'normal', indent = 0) => {
            if (y > 270) { 
                doc.addPage();
                y = 20;
            }
            doc.setFont('helvetica', style);
            doc.setFontSize(size);
            const lines = doc.splitTextToSize(text, pageWidth - (margin * 2) - indent);
            doc.text(lines, margin + indent, y);
            y += lines.length * (size * 0.4) + 2;
        }
        
        const addSectionHeader = (text: string) => {
            y += 5;
            addText(text, 12, 'bold');
            doc.setDrawColor(0, 82, 163); // blue line
            doc.line(margin, y - 1, margin + 50, y - 1);
            y += 2;
        }

        addText('Legal Document Analysis Report', 18, 'bold');
        y += 5;

        addSectionHeader('Case Details');
        addText(`Court Name: ${data.courtName}`, 10, 'normal');
        addText(`Suit Number: ${data.suitNumber}`, 10, 'normal');
        
        addSectionHeader('Parties');
        addText('Plaintiffs:', 10, 'bold');
        data.plaintiffs.forEach(p => addText(`• ${p}`, 10, 'normal', 5));
        y += 3;
        addText('Defendants:', 10, 'bold');
        data.defendants.forEach(d => addText(`• ${d}`, 10, 'normal', 5));
        
        addSectionHeader('Document Index');
        doc.autoTable({
            startY: y,
            head: [['No.', 'Date', 'Document', 'Pages']],
            body: data.documentIndex.map(item => [item.no, item.date, item.document, item.pages]),
            theme: 'grid',
            headStyles: { fillColor: [22, 78, 99] }
        });
        y = doc.autoTable.previous.finalY + 10;
        
        if (data.agreements && data.agreements.length > 0) {
            addSectionHeader('Agreements & Signatories');
            doc.autoTable({
                startY: y,
                head: [['Agreement', 'Signatory', 'On Behalf Of']],
                body: data.agreements.flatMap(a => a.signatories.map(s => [a.agreementName, s.name, s.onBehalfOf])),
                theme: 'grid',
                headStyles: { fillColor: [22, 78, 99] }
            });
            y = doc.autoTable.previous.finalY + 10;
        }

        if (data.crossReferences && data.crossReferences.length > 0) {
            addSectionHeader('Cross-References');
             doc.autoTable({
                startY: y,
                head: [['Source Agreement', 'Clause', 'Referenced', 'Description']],
                body: data.crossReferences.map(r => [r.sourceAgreement, r.sourceClause, r.referencedAgreement, r.description]),
                theme: 'grid',
                headStyles: { fillColor: [22, 78, 99] },
                columnStyles: { 3: { cellWidth: 'auto' } }
            });
            y = doc.autoTable.previous.finalY + 10;
        }
        
        doc.save(`${filename}.pdf`);
    } else if (format === 'docx') {
        const createHeaderRow = (texts: string[]) => new TableRow({
            children: texts.map(text => new TableCell({
                children: [new Paragraph({ children: [new TextRun({ text, bold: true })] })],
                shading: { fill: "E0E0E0", type: ShadingType.CLEAR },
                verticalAlign: VerticalAlign.CENTER,
            })),
        });
        const createTableRow = (texts: string[]) => new TableRow({
            children: texts.map(text => new TableCell({ children: [new Paragraph(text)] })),
        });

        const sections = [
            new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun("Legal Document Analysis Report")] }),
            new Paragraph({ text: "" }),
            new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Case Details")] }),
            new Paragraph({ children: [new TextRun({ text: "Court Name: ", bold: true }), new TextRun(data.courtName)] }),
            new Paragraph({ children: [new TextRun({ text: "Suit Number: ", bold: true }), new TextRun(data.suitNumber)] }),
            new Paragraph({ text: "" }),
            new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Parties")] }),
            new Paragraph({ children: [new TextRun({ text: "Plaintiffs", bold: true })] }),
            ...data.plaintiffs.map(p => new Paragraph({ text: p, bullet: { level: 0 } })),
            new Paragraph({ text: "" }),
            new Paragraph({ children: [new TextRun({ text: "Defendants", bold: true })] }),
            ...data.defendants.map(d => new Paragraph({ text: d, bullet: { level: 0 } })),
            new Paragraph({ text: "" }),
            new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Document Index")] }),
            new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                rows: [
                    createHeaderRow(['No.', 'Date', 'Document', 'Pages']),
                    ...data.documentIndex.map(item => createTableRow([item.no, item.date, item.document, item.pages])),
                ],
            }),
        ];

        if (data.agreements && data.agreements.length > 0) {
            sections.push(new Paragraph({ text: "" }));
            sections.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Agreements & Signatories")] }));
            sections.push(new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                rows: [
                    createHeaderRow(['Agreement', 'Signatory', 'On Behalf Of']),
                    ...data.agreements.flatMap(a => a.signatories.map(s => createTableRow([a.agreementName, s.name, s.onBehalfOf]))),
                ],
            }));
        }

        if (data.crossReferences && data.crossReferences.length > 0) {
            sections.push(new Paragraph({ text: "" }));
            sections.push(new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun("Cross-References")] }));
            sections.push(new Table({
                width: { size: 100, type: WidthType.PERCENTAGE },
                rows: [
                    createHeaderRow(['Source Agreement', 'Clause', 'Referenced Agreement', 'Description']),
                    ...data.crossReferences.map(ref => createTableRow([ref.sourceAgreement, ref.sourceClause, ref.referencedAgreement, ref.description])),
                ],
            }));
        }

        const doc = new Document({ sections: [{ children: sections }] });

        Packer.toBlob(doc).then((blob: Blob) => {
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${filename}.docx`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        });
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-end mb-6 border-b border-gray-700 pb-4">
        <DownloadButtons onDownload={handleDownload} />
      </div>
      <InfoCard title="Court Name">
        <p className="font-semibold text-lg">{data.courtName}</p>
      </InfoCard>

      <InfoCard title="Suit Number">
        <p className="font-mono text-lg bg-gray-900 px-3 py-1 rounded-md inline-block">{data.suitNumber}</p>
      </InfoCard>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <InfoCard title="Plaintiffs">
          <ul className="list-disc list-inside space-y-1">
            {data.plaintiffs.map((p, i) => <li key={i}>{p}</li>)}
          </ul>
        </InfoCard>
        <InfoCard title="Defendants">
          <ul className="list-disc list-inside space-y-1">
            {data.defendants.map((d, i) => <li key={i}>{d}</li>)}
          </ul>
        </InfoCard>
      </div>

      <div>
        <h3 className="text-lg font-bold text-blue-300 mb-3 uppercase tracking-wider">Document Index</h3>
        <div className="overflow-x-auto bg-gray-700/50 rounded-lg">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-900/50 text-xs text-gray-300 uppercase">
              <tr>
                <th className="px-4 py-3">No.</th>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Document</th>
                <th className="px-4 py-3">Pages</th>
              </tr>
            </thead>
            <tbody>
              {data.documentIndex.map((item, index) => (
                <tr key={index} className="border-b border-gray-700 last:border-b-0">
                  <td className="px-4 py-3 font-medium">{item.no}</td>
                  <td className="px-4 py-3">{item.date}</td>
                  <td className="px-4 py-3">{item.document}</td>
                  <td className="px-4 py-3 font-mono">{item.pages}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {data.agreements && data.agreements.length > 0 && (
          <SignatoriesTable agreements={data.agreements} />
      )}

      {data.crossReferences && data.crossReferences.length > 0 && (
          <CrossReferencesTable crossReferences={data.crossReferences} />
      )}
    </div>
  );
};

export default ExtractionResult;

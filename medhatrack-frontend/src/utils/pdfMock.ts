import { PreviousQuestionPaper } from '../types/medhatrack';

function escapePdfText(input: string): string {
  return input
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

export function buildMockPastPaperPdfBlob(paper: PreviousQuestionPaper): Blob {
  const lines = [
    'MedhaTrack — Previous Question Archive (Round 1 Static Preview)',
    '----------------------------------------------------------------',
    `Course: ${paper.courseCode} — ${paper.courseTitle}`,
    `Exam Title: ${paper.title}`,
    `Category: ${paper.examCategory} | Term: ${paper.termLabel} (${paper.examYear})`,
    `Submitted By: ${paper.teacherName}`,
    '----------------------------------------------------------------',
    'Sample Archived Questions (Visual Mockup Placeholder):',
    '1. Define the core protocol/architecture principles covered in this unit. [5 Marks]',
    '2. Compare two key design trade-offs discussed in class with examples. [10 Marks]',
    '3. Analyze the given system scenario and propose an optimized solution. [15 Marks]',
    '',
    'Note: Live institutional PDFs will be served via private signed storage in Build Phase.',
  ];

  const textOps = lines
    .map((line, index) => {
      const y = 760 - index * 24;
      const fontSize = index === 0 ? 14 : 11;
      return `BT /F1 ${fontSize} Tf 48 ${y} Td (${escapePdfText(line)}) Tj ET`;
    })
    .join('\n');

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>\nendobj\n',
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
    `5 0 obj\n<< /Length ${textOps.length} >>\nstream\n${textOps}\nendstream\nendobj\n`,
  ];

  let pdf = '%PDF-1.4\n';
  const offsets: number[] = [0];

  for (const obj of objects) {
    offsets.push(pdf.length);
    pdf += obj;
  }

  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length + 1}\n`;
  pdf += '0000000000 65535 f \n';
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }

  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
}

export function triggerPastPaperDownload(paper: PreviousQuestionPaper): void {
  const link = document.createElement('a');
  const safeFileName = paper.fileName.toLowerCase().endsWith('.pdf')
    ? paper.fileName
    : `${paper.fileName}.pdf`;

  if (paper.localObjectUrl) {
    link.href = paper.localObjectUrl;
    link.download = safeFileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return;
  }

  const blob = buildMockPastPaperPdfBlob(paper);
  const url = URL.createObjectURL(blob);
  link.href = url;
  link.download = safeFileName;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}
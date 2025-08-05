import React, { useState, useRef } from 'react';
import { FileText, Download, Printer, Save, Eye, Settings, Plus, X, Image, Calendar, User, Clipboard } from 'lucide-react';

interface ReportTemplate {
  id: string;
  name: string;
  type: 'PREGNANCY' | 'BREEDING_SOUNDNESS' | 'FOLLICULAR' | 'GENERAL';
  sections: ReportSection[];
  header: {
    includeClinic: boolean;
    includeLogo: boolean;
    includeDate: boolean;
    includeExaminer: boolean;
  };
  footer: {
    includeSignature: boolean;
    includeDisclaimer: boolean;
    customText?: string;
  };
}

interface ReportSection {
  id: string;
  title: string;
  type: 'TEXT' | 'FINDINGS' | 'MEASUREMENTS' | 'IMAGES' | 'RECOMMENDATIONS' | 'DIAGNOSIS';
  content: string;
  required: boolean;
  order: number;
}

interface ReportData {
  examId: string;
  animalInfo: {
    name: string;
    id: string;
    species: string;
    age: string;
    weight: string;
    owner: string;
  };
  examDetails: {
    date: Date;
    examiner: string;
    type: string;
    duration: number;
    equipment: string;
  };
  findings: Array<{
    structure: string;
    description: string;
    measurements: Array<{
      parameter: string;
      value: number;
      unit: string;
    }>;
  }>;
  images: Array<{
    id: string;
    filename: string;
    description: string;
    annotations: string[];
  }>;
  diagnosis: string;
  recommendations: string[];
  nextExamDate?: Date;
  notes: string;
}

const UltrasoundReportGenerator: React.FC = () => {
  const [selectedTemplate, setSelectedTemplate] = useState<ReportTemplate | null>(null);
  const [reportData, setReportData] = useState<ReportData | null>(null);
  const [previewMode, setPreviewMode] = useState(false);
  const [customSections, setCustomSections] = useState<ReportSection[]>([]);
  const [showTemplateEditor, setShowTemplateEditor] = useState(false);
  const [reportSettings, setReportSettings] = useState({
    format: 'PDF',
    includeImages: true,
    includeStatistics: true,
    includeTimeline: false,
    logoUrl: '',
    clinicName: 'Veterinary Reproduction Center',
    clinicAddress: '123 Veterinary Way, City, State 12345',
    clinicPhone: '(555) 123-4567',
    clinicEmail: 'info@vetrepro.com'
  });

  const printRef = useRef<HTMLDivElement>(null);

  // Mock templates
  const mockTemplates: ReportTemplate[] = [
    {
      id: 'pregnancy_template',
      name: 'Pregnancy Examination Report',
      type: 'PREGNANCY',
      sections: [
        {
          id: 'animal_info',
          title: 'Animal Information',
          type: 'TEXT',
          content: 'Animal details and owner information',
          required: true,
          order: 1
        },
        {
          id: 'exam_details',
          title: 'Examination Details',
          type: 'TEXT',
          content: 'Date, examiner, and examination parameters',
          required: true,
          order: 2
        },
        {
          id: 'findings',
          title: 'Ultrasound Findings',
          type: 'FINDINGS',
          content: 'Detailed findings from ultrasound examination',
          required: true,
          order: 3
        },
        {
          id: 'measurements',
          title: 'Measurements',
          type: 'MEASUREMENTS',
          content: 'Fetal measurements and gestational age estimation',
          required: true,
          order: 4
        },
        {
          id: 'images',
          title: 'Images',
          type: 'IMAGES',
          content: 'Ultrasound images with annotations',
          required: false,
          order: 5
        },
        {
          id: 'diagnosis',
          title: 'Diagnosis',
          type: 'DIAGNOSIS',
          content: 'Final diagnosis and pregnancy status',
          required: true,
          order: 6
        },
        {
          id: 'recommendations',
          title: 'Recommendations',
          type: 'RECOMMENDATIONS',
          content: 'Follow-up recommendations and care instructions',
          required: true,
          order: 7
        }
      ],
      header: {
        includeClinic: true,
        includeLogo: true,
        includeDate: true,
        includeExaminer: true
      },
      footer: {
        includeSignature: true,
        includeDisclaimer: true,
        customText: 'This report contains confidential veterinary information.'
      }
    },
    {
      id: 'breeding_soundness_template',
      name: 'Breeding Soundness Examination',
      type: 'BREEDING_SOUNDNESS',
      sections: [
        {
          id: 'animal_info',
          title: 'Animal Information',
          type: 'TEXT',
          content: 'Animal details and breeding history',
          required: true,
          order: 1
        },
        {
          id: 'reproductive_tract',
          title: 'Reproductive Tract Evaluation',
          type: 'FINDINGS',
          content: 'Comprehensive reproductive tract assessment',
          required: true,
          order: 2
        },
        {
          id: 'ovarian_activity',
          title: 'Ovarian Activity',
          type: 'FINDINGS',
          content: 'Follicular development and corpus luteum assessment',
          required: true,
          order: 3
        },
        {
          id: 'breeding_recommendation',
          title: 'Breeding Recommendation',
          type: 'RECOMMENDATIONS',
          content: 'Breeding readiness and timing recommendations',
          required: true,
          order: 4
        }
      ],
      header: {
        includeClinic: true,
        includeLogo: true,
        includeDate: true,
        includeExaminer: true
      },
      footer: {
        includeSignature: true,
        includeDisclaimer: true
      }
    }
  ];

  // Mock report data
  const mockReportData: ReportData = {
    examId: 'EX001',
    animalInfo: {
      name: 'Bella',
      id: 'A001',
      species: 'Bovine',
      age: '3 years',
      weight: '450 kg',
      owner: 'Farm Owner'
    },
    examDetails: {
      date: new Date('2024-01-15'),
      examiner: 'Dr. Smith',
      type: 'Pregnancy Check',
      duration: 25,
      equipment: 'SonoSite M-Turbo with 5-2MHz probe'
    },
    findings: [
      {
        structure: 'Uterus',
        description: 'Fluid-filled uterine horn with echogenic fetal structures',
        measurements: [
          { parameter: 'Crown-rump length', value: 45, unit: 'mm' },
          { parameter: 'Biparietal diameter', value: 32, unit: 'mm' }
        ]
      },
      {
        structure: 'Ovaries',
        description: 'Right ovary with corpus luteum, left ovary normal',
        measurements: [
          { parameter: 'Corpus luteum diameter', value: 18, unit: 'mm' }
        ]
      }
    ],
    images: [
      {
        id: 'IMG001',
        filename: 'pregnancy_45days.jpg',
        description: 'Fetus at 45 days gestation',
        annotations: ['Crown-rump length measurement', 'Fetal heart beat detected']
      },
      {
        id: 'IMG002',
        filename: 'corpus_luteum.jpg',
        description: 'Corpus luteum in right ovary',
        annotations: ['Corpus luteum diameter measurement']
      }
    ],
    diagnosis: 'Pregnant - 45 days gestation, single fetus',
    recommendations: [
      'Recheck pregnancy at 60 days',
      'Provide adequate nutrition for pregnant cow',
      'Monitor for signs of abortion',
      'Vaccinate according to herd health protocol'
    ],
    nextExamDate: new Date('2024-03-15'),
    notes: 'Normal pregnancy progression. Fetal viability confirmed by heartbeat detection.'
  };

  React.useEffect(() => {
    if (mockTemplates.length > 0) {
      setSelectedTemplate(mockTemplates[0]);
    }
    setReportData(mockReportData);
  }, []);

  const generateReport = () => {
    if (!selectedTemplate || !reportData) return;

    const reportContent = {
      template: selectedTemplate,
      data: reportData,
      settings: reportSettings,
      customSections,
      generatedAt: new Date()
    };

    console.log('Generated report:', reportContent);
    return reportContent;
  };

  const handlePreview = () => {
    setPreviewMode(true);
  };

  const handlePrint = () => {
    if (printRef.current) {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <html>
            <head>
              <title>Ultrasound Report</title>
              <style>
                body { font-family: Arial, sans-serif; margin: 20px; }
                .header { border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px; }
                .section { margin-bottom: 20px; }
                .section-title { font-size: 18px; font-weight: bold; color: #333; border-bottom: 1px solid #ccc; padding-bottom: 5px; }
                .measurement-table { width: 100%; border-collapse: collapse; margin-top: 10px; }
                .measurement-table th, .measurement-table td { border: 1px solid #ddd; padding: 8px; text-align: left; }
                .measurement-table th { background-color: #f4f4f4; }
                .footer { border-top: 2px solid #333; padding-top: 10px; margin-top: 30px; }
                @media print { .no-print { display: none; } }
              </style>
            </head>
            <body>
              ${printRef.current.innerHTML}
            </body>
          </html>
        `);
        printWindow.document.close();
        printWindow.print();
      }
    }
  };

  const handleExport = (format: string) => {
    const reportContent = generateReport();
    
    if (format === 'PDF') {
      // In a real implementation, you would use a PDF library like jsPDF or html2pdf
      console.log('Exporting as PDF...');
    } else if (format === 'WORD') {
      // In a real implementation, you would use a library like docx or html-docx-js
      console.log('Exporting as Word document...');
    } else if (format === 'HTML') {
      const htmlContent = printRef.current?.innerHTML || '';
      const blob = new Blob([htmlContent], { type: 'text/html' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'ultrasound_report.html';
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  const addCustomSection = () => {
    const newSection: ReportSection = {
      id: `custom_${Date.now()}`,
      title: 'Custom Section',
      type: 'TEXT',
      content: '',
      required: false,
      order: customSections.length + 10
    };
    setCustomSections([...customSections, newSection]);
  };

  const removeCustomSection = (sectionId: string) => {
    setCustomSections(customSections.filter(s => s.id !== sectionId));
  };

  const updateCustomSection = (sectionId: string, updates: Partial<ReportSection>) => {
    setCustomSections(customSections.map(s => s.id === sectionId ? { ...s, ...updates } : s));
  };

  const ReportPreview: React.FC = () => {
    if (!selectedTemplate || !reportData) return null;

    const allSections = [...selectedTemplate.sections, ...customSections].sort((a, b) => a.order - b.order);

    return (
      <div ref={printRef} className="bg-white p-8 shadow-lg max-w-4xl mx-auto">
        {/* Header */}
        {selectedTemplate.header.includeClinic && (
          <div className="header text-center mb-8">
            <h1 className="text-2xl font-bold text-gray-900">{reportSettings.clinicName}</h1>
            <p className="text-gray-600">{reportSettings.clinicAddress}</p>
            <p className="text-gray-600">{reportSettings.clinicPhone} | {reportSettings.clinicEmail}</p>
          </div>
        )}

        <div className="text-center mb-8">
          <h2 className="text-xl font-bold text-gray-900 mb-2">ULTRASOUND EXAMINATION REPORT</h2>
          {selectedTemplate.header.includeDate && (
            <p className="text-gray-600">Date: {reportData.examDetails.date.toLocaleDateString()}</p>
          )}
          {selectedTemplate.header.includeExaminer && (
            <p className="text-gray-600">Examiner: {reportData.examDetails.examiner}</p>
          )}
        </div>

        {/* Report Sections */}
        {allSections.map((section) => (
          <div key={section.id} className="section mb-6">
            <h3 className="section-title text-lg font-semibold text-gray-900 mb-3">{section.title}</h3>
            
            {section.type === 'TEXT' && section.id === 'animal_info' && (
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p><strong>Animal Name:</strong> {reportData.animalInfo.name}</p>
                  <p><strong>ID:</strong> {reportData.animalInfo.id}</p>
                  <p><strong>Species:</strong> {reportData.animalInfo.species}</p>
                </div>
                <div>
                  <p><strong>Age:</strong> {reportData.animalInfo.age}</p>
                  <p><strong>Weight:</strong> {reportData.animalInfo.weight}</p>
                  <p><strong>Owner:</strong> {reportData.animalInfo.owner}</p>
                </div>
              </div>
            )}

            {section.type === 'TEXT' && section.id === 'exam_details' && (
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div>
                  <p><strong>Examination Type:</strong> {reportData.examDetails.type}</p>
                  <p><strong>Duration:</strong> {reportData.examDetails.duration} minutes</p>
                </div>
                <div>
                  <p><strong>Equipment:</strong> {reportData.examDetails.equipment}</p>
                </div>
              </div>
            )}

            {section.type === 'FINDINGS' && (
              <div className="mb-4">
                {reportData.findings.map((finding, index) => (
                  <div key={index} className="mb-4 p-4 bg-gray-50 rounded-lg">
                    <h4 className="font-semibold text-gray-900">{finding.structure}</h4>
                    <p className="text-gray-700 mt-2">{finding.description}</p>
                  </div>
                ))}
              </div>
            )}

            {section.type === 'MEASUREMENTS' && (
              <div className="mb-4">
                <table className="measurement-table w-full">
                  <thead>
                    <tr>
                      <th>Structure</th>
                      <th>Parameter</th>
                      <th>Value</th>
                      <th>Unit</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportData.findings.map((finding, findingIndex) =>
                      finding.measurements.map((measurement, measurementIndex) => (
                        <tr key={`${findingIndex}-${measurementIndex}`}>
                          {measurementIndex === 0 && (
                            <td rowSpan={finding.measurements.length}>{finding.structure}</td>
                          )}
                          <td>{measurement.parameter}</td>
                          <td>{measurement.value}</td>
                          <td>{measurement.unit}</td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}

            {section.type === 'IMAGES' && reportSettings.includeImages && (
              <div className="mb-4">
                <div className="grid grid-cols-2 gap-4">
                  {reportData.images.map((image) => (
                    <div key={image.id} className="border border-gray-300 rounded-lg p-4">
                      <div className="bg-gray-200 h-48 rounded-lg flex items-center justify-center mb-2">
                        <Image className="w-12 h-12 text-gray-400" />
                      </div>
                      <p className="text-sm font-medium text-gray-900">{image.description}</p>
                      <ul className="text-xs text-gray-600 mt-1">
                        {image.annotations.map((annotation, index) => (
                          <li key={index}>• {annotation}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {section.type === 'DIAGNOSIS' && (
              <div className="mb-4 p-4 bg-blue-50 rounded-lg">
                <p className="font-semibold text-blue-900">{reportData.diagnosis}</p>
              </div>
            )}

            {section.type === 'RECOMMENDATIONS' && (
              <div className="mb-4">
                <ul className="space-y-2">
                  {reportData.recommendations.map((recommendation, index) => (
                    <li key={index} className="flex items-start">
                      <span className="text-blue-600 mr-2">•</span>
                      <span className="text-gray-700">{recommendation}</span>
                    </li>
                  ))}
                </ul>
                {reportData.nextExamDate && (
                  <p className="mt-4 p-3 bg-yellow-50 rounded-lg">
                    <strong>Next Examination:</strong> {reportData.nextExamDate.toLocaleDateString()}
                  </p>
                )}
              </div>
            )}

            {section.type === 'TEXT' && !['animal_info', 'exam_details'].includes(section.id) && (
              <div className="mb-4">
                <p className="text-gray-700">{section.content}</p>
              </div>
            )}
          </div>
        ))}

        {/* Notes */}
        {reportData.notes && (
          <div className="section mb-6">
            <h3 className="section-title text-lg font-semibold text-gray-900 mb-3">Additional Notes</h3>
            <p className="text-gray-700">{reportData.notes}</p>
          </div>
        )}

        {/* Footer */}
        <div className="footer mt-8 pt-6 border-t border-gray-300">
          {selectedTemplate.footer.includeSignature && (
            <div className="mb-4">
              <p className="text-gray-700">Veterinarian Signature: ___________________________</p>
              <p className="text-sm text-gray-600 mt-1">Dr. {reportData.examDetails.examiner}</p>
            </div>
          )}
          {selectedTemplate.footer.includeDisclaimer && (
            <div className="text-xs text-gray-500">
              <p>This report contains confidential veterinary information and should be handled according to privacy regulations.</p>
            </div>
          )}
          {selectedTemplate.footer.customText && (
            <div className="text-xs text-gray-500 mt-2">
              <p>{selectedTemplate.footer.customText}</p>
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Ultrasound Report Generator</h1>
            <p className="text-gray-600">Generate professional ultrasound examination reports</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePreview}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
            >
              <Eye className="w-4 h-4" />
              Preview
            </button>
            <button
              onClick={handlePrint}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center gap-2"
            >
              <Printer className="w-4 h-4" />
              Print
            </button>
            <div className="relative">
              <button
                className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 flex items-center gap-2"
                onClick={() => handleExport('PDF')}
              >
                <Download className="w-4 h-4" />
                Export
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Settings Panel */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Report Settings</h3>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Template</label>
                <select
                  value={selectedTemplate?.id || ''}
                  onChange={(e) => {
                    const template = mockTemplates.find(t => t.id === e.target.value);
                    setSelectedTemplate(template || null);
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {mockTemplates.map(template => (
                    <option key={template.id} value={template.id}>{template.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Export Format</label>
                <select
                  value={reportSettings.format}
                  onChange={(e) => setReportSettings({...reportSettings, format: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="PDF">PDF</option>
                  <option value="WORD">Word Document</option>
                  <option value="HTML">HTML</option>
                </select>
              </div>

              <div className="space-y-3">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={reportSettings.includeImages}
                    onChange={(e) => setReportSettings({...reportSettings, includeImages: e.target.checked})}
                    className="mr-2"
                  />
                  <span className="text-sm text-gray-700">Include Images</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={reportSettings.includeStatistics}
                    onChange={(e) => setReportSettings({...reportSettings, includeStatistics: e.target.checked})}
                    className="mr-2"
                  />
                  <span className="text-sm text-gray-700">Include Statistics</span>
                </label>
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={reportSettings.includeTimeline}
                    onChange={(e) => setReportSettings({...reportSettings, includeTimeline: e.target.checked})}
                    className="mr-2"
                  />
                  <span className="text-sm text-gray-700">Include Timeline</span>
                </label>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Clinic Name</label>
                <input
                  type="text"
                  value={reportSettings.clinicName}
                  onChange={(e) => setReportSettings({...reportSettings, clinicName: e.target.value})}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-gray-200">
              <h4 className="text-md font-semibold text-gray-900 mb-3">Custom Sections</h4>
              <div className="space-y-2">
                {customSections.map((section) => (
                  <div key={section.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <span className="text-sm text-gray-700">{section.title}</span>
                    <button
                      onClick={() => removeCustomSection(section.id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <button
                  onClick={addCustomSection}
                  className="w-full p-2 border border-dashed border-gray-300 rounded-lg hover:border-gray-400 flex items-center justify-center gap-2 text-gray-600"
                >
                  <Plus className="w-4 h-4" />
                  Add Custom Section
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Report Preview */}
        <div className="lg:col-span-3">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Report Preview</h3>
              <p className="text-sm text-gray-600">Preview your ultrasound report before generating</p>
            </div>
            
            <div className="border border-gray-300 rounded-lg overflow-hidden">
              <ReportPreview />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UltrasoundReportGenerator; 
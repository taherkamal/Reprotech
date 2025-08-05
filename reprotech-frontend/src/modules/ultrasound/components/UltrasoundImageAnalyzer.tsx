import React, { useState, useRef, useEffect } from 'react';
import { Ruler, Circle, Square, Type, MousePointer, RotateCcw, ZoomIn, ZoomOut, Download, Upload, Trash2, Save } from 'lucide-react';

interface Measurement {
  id: string;
  type: 'LENGTH' | 'DIAMETER' | 'AREA' | 'CIRCUMFERENCE' | 'ANGLE';
  coordinates: { x1: number; y1: number; x2?: number; y2?: number; points?: { x: number; y: number }[] };
  value: number;
  unit: string;
  label: string;
  color: string;
}

interface Annotation {
  id: string;
  type: 'ARROW' | 'CIRCLE' | 'RECTANGLE' | 'TEXT' | 'MARKER';
  position: { x: number; y: number };
  size?: { width: number; height: number };
  content: string;
  color: string;
  fontSize?: number;
}

interface ImageData {
  id: string;
  filename: string;
  src: string;
  width: number;
  height: number;
  scale: number; // pixels per mm
  measurements: Measurement[];
  annotations: Annotation[];
  quality: 'EXCELLENT' | 'GOOD' | 'FAIR' | 'POOR';
}

const UltrasoundImageAnalyzer: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const imageRef = useRef<HTMLImageElement>(null);
  const [image, setImage] = useState<ImageData | null>(null);
  const [currentTool, setCurrentTool] = useState<'SELECT' | 'RULER' | 'CIRCLE' | 'RECTANGLE' | 'TEXT' | 'MARKER'>('SELECT');
  const [isDrawing, setIsDrawing] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [currentMeasurement, setCurrentMeasurement] = useState<Partial<Measurement> | null>(null);
  const [currentAnnotation, setCurrentAnnotation] = useState<Partial<Annotation> | null>(null);
  const [selectedItem, setSelectedItem] = useState<string | null>(null);
  const [showCalibrationModal, setShowCalibrationModal] = useState(false);
  const [calibrationScale, setCalibrationScale] = useState(1);

  // Mock image data
  const mockImage: ImageData = {
    id: 'img_001',
    filename: 'ultrasound_bovine_pregnancy.jpg',
    src: '/api/placeholder/600/400',
    width: 600,
    height: 400,
    scale: 10, // 10 pixels per mm
    measurements: [
      {
        id: 'M001',
        type: 'LENGTH',
        coordinates: { x1: 150, y1: 200, x2: 250, y2: 200 },
        value: 10.0,
        unit: 'mm',
        label: 'Crown-rump length',
        color: '#FF0000'
      },
      {
        id: 'M002',
        type: 'DIAMETER',
        coordinates: { x1: 300, y1: 150, x2: 350, y2: 150 },
        value: 5.0,
        unit: 'mm',
        label: 'Gestational sac',
        color: '#00FF00'
      }
    ],
    annotations: [
      {
        id: 'A001',
        type: 'ARROW',
        position: { x: 200, y: 180 },
        content: 'Fetus',
        color: '#0000FF',
        size: { width: 20, height: 15 }
      },
      {
        id: 'A002',
        type: 'TEXT',
        position: { x: 100, y: 50 },
        content: 'Uterine horn',
        color: '#FF00FF',
        fontSize: 14
      }
    ],
    quality: 'EXCELLENT'
  };

  useEffect(() => {
    setImage(mockImage);
  }, []);

  useEffect(() => {
    if (image && canvasRef.current) {
      drawCanvas();
    }
  }, [image, zoom, pan, currentMeasurement, currentAnnotation]);

  const drawCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Save context
    ctx.save();

    // Apply zoom and pan
    ctx.scale(zoom, zoom);
    ctx.translate(pan.x, pan.y);

    // Draw image
    if (imageRef.current) {
      ctx.drawImage(imageRef.current, 0, 0, image.width, image.height);
    }

    // Draw measurements
    image.measurements.forEach(measurement => {
      drawMeasurement(ctx, measurement);
    });

    // Draw annotations
    image.annotations.forEach(annotation => {
      drawAnnotation(ctx, annotation);
    });

    // Draw current measurement being created
    if (currentMeasurement) {
      drawMeasurement(ctx, currentMeasurement as Measurement);
    }

    // Draw current annotation being created
    if (currentAnnotation) {
      drawAnnotation(ctx, currentAnnotation as Annotation);
    }

    // Restore context
    ctx.restore();
  };

  const drawMeasurement = (ctx: CanvasRenderingContext2D, measurement: Measurement) => {
    ctx.strokeStyle = measurement.color;
    ctx.lineWidth = 2;
    ctx.font = '12px Arial';
    ctx.fillStyle = measurement.color;

    switch (measurement.type) {
      case 'LENGTH':
        if (measurement.coordinates.x2 !== undefined && measurement.coordinates.y2 !== undefined) {
          // Draw line
          ctx.beginPath();
          ctx.moveTo(measurement.coordinates.x1, measurement.coordinates.y1);
          ctx.lineTo(measurement.coordinates.x2, measurement.coordinates.y2);
          ctx.stroke();

          // Draw endpoints
          ctx.beginPath();
          ctx.arc(measurement.coordinates.x1, measurement.coordinates.y1, 3, 0, 2 * Math.PI);
          ctx.fill();
          ctx.beginPath();
          ctx.arc(measurement.coordinates.x2, measurement.coordinates.y2, 3, 0, 2 * Math.PI);
          ctx.fill();

          // Draw label
          const midX = (measurement.coordinates.x1 + measurement.coordinates.x2) / 2;
          const midY = (measurement.coordinates.y1 + measurement.coordinates.y2) / 2;
          ctx.fillText(`${measurement.label}: ${measurement.value}${measurement.unit}`, midX + 5, midY - 5);
        }
        break;

      case 'DIAMETER':
        if (measurement.coordinates.x2 !== undefined && measurement.coordinates.y2 !== undefined) {
          const centerX = (measurement.coordinates.x1 + measurement.coordinates.x2) / 2;
          const centerY = (measurement.coordinates.y1 + measurement.coordinates.y2) / 2;
          const radius = Math.sqrt(
            Math.pow(measurement.coordinates.x2 - measurement.coordinates.x1, 2) +
            Math.pow(measurement.coordinates.y2 - measurement.coordinates.y1, 2)
          ) / 2;

          // Draw circle
          ctx.beginPath();
          ctx.arc(centerX, centerY, radius, 0, 2 * Math.PI);
          ctx.stroke();

          // Draw diameter line
          ctx.beginPath();
          ctx.moveTo(measurement.coordinates.x1, measurement.coordinates.y1);
          ctx.lineTo(measurement.coordinates.x2, measurement.coordinates.y2);
          ctx.stroke();

          // Draw label
          ctx.fillText(`${measurement.label}: ${measurement.value}${measurement.unit}`, centerX + 5, centerY - radius - 5);
        }
        break;

      case 'AREA':
        if (measurement.coordinates.points) {
          ctx.beginPath();
          ctx.moveTo(measurement.coordinates.points[0].x, measurement.coordinates.points[0].y);
          for (let i = 1; i < measurement.coordinates.points.length; i++) {
            ctx.lineTo(measurement.coordinates.points[i].x, measurement.coordinates.points[i].y);
          }
          ctx.closePath();
          ctx.stroke();

          // Draw label at centroid
          const centroidX = measurement.coordinates.points.reduce((sum, p) => sum + p.x, 0) / measurement.coordinates.points.length;
          const centroidY = measurement.coordinates.points.reduce((sum, p) => sum + p.y, 0) / measurement.coordinates.points.length;
          ctx.fillText(`${measurement.label}: ${measurement.value}${measurement.unit}`, centroidX, centroidY);
        }
        break;
    }
  };

  const drawAnnotation = (ctx: CanvasRenderingContext2D, annotation: Annotation) => {
    ctx.strokeStyle = annotation.color;
    ctx.fillStyle = annotation.color;
    ctx.lineWidth = 2;

    switch (annotation.type) {
      case 'ARROW':
        // Draw arrow
        const arrowSize = annotation.size || { width: 20, height: 15 };
        ctx.beginPath();
        ctx.moveTo(annotation.position.x, annotation.position.y);
        ctx.lineTo(annotation.position.x + arrowSize.width, annotation.position.y);
        ctx.lineTo(annotation.position.x + arrowSize.width - 5, annotation.position.y - 5);
        ctx.moveTo(annotation.position.x + arrowSize.width, annotation.position.y);
        ctx.lineTo(annotation.position.x + arrowSize.width - 5, annotation.position.y + 5);
        ctx.stroke();

        // Draw label
        ctx.font = `${annotation.fontSize || 12}px Arial`;
        ctx.fillText(annotation.content, annotation.position.x, annotation.position.y - 10);
        break;

      case 'CIRCLE':
        const radius = annotation.size?.width || 20;
        ctx.beginPath();
        ctx.arc(annotation.position.x, annotation.position.y, radius, 0, 2 * Math.PI);
        ctx.stroke();
        break;

      case 'RECTANGLE':
        const width = annotation.size?.width || 40;
        const height = annotation.size?.height || 30;
        ctx.beginPath();
        ctx.rect(annotation.position.x, annotation.position.y, width, height);
        ctx.stroke();
        break;

      case 'TEXT':
        ctx.font = `${annotation.fontSize || 12}px Arial`;
        ctx.fillText(annotation.content, annotation.position.x, annotation.position.y);
        break;

      case 'MARKER':
        ctx.beginPath();
        ctx.arc(annotation.position.x, annotation.position.y, 5, 0, 2 * Math.PI);
        ctx.fill();
        break;
    }
  };

  const handleCanvasClick = (event: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas || !image) return;

    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) / zoom - pan.x;
    const y = (event.clientY - rect.top) / zoom - pan.y;

    switch (currentTool) {
      case 'RULER':
        if (!isDrawing) {
          setCurrentMeasurement({
            id: `M${Date.now()}`,
            type: 'LENGTH',
            coordinates: { x1: x, y1: y },
            color: '#FF0000',
            label: 'Length',
            unit: 'mm'
          });
          setIsDrawing(true);
        } else {
          if (currentMeasurement) {
            const distance = Math.sqrt(
              Math.pow(x - currentMeasurement.coordinates!.x1, 2) +
              Math.pow(y - currentMeasurement.coordinates!.y1, 2)
            );
            const value = distance / image.scale;

            const newMeasurement: Measurement = {
              ...currentMeasurement,
              coordinates: { ...currentMeasurement.coordinates!, x2: x, y2: y },
              value: parseFloat(value.toFixed(2))
            } as Measurement;

            setImage(prev => prev ? {
              ...prev,
              measurements: [...prev.measurements, newMeasurement]
            } : null);
          }
          setCurrentMeasurement(null);
          setIsDrawing(false);
        }
        break;

      case 'TEXT':
        const text = prompt('Enter text:');
        if (text) {
          const newAnnotation: Annotation = {
            id: `A${Date.now()}`,
            type: 'TEXT',
            position: { x, y },
            content: text,
            color: '#000000',
            fontSize: 12
          };

          setImage(prev => prev ? {
            ...prev,
            annotations: [...prev.annotations, newAnnotation]
          } : null);
        }
        break;

      case 'MARKER':
        const newMarker: Annotation = {
          id: `A${Date.now()}`,
          type: 'MARKER',
          position: { x, y },
          content: 'Marker',
          color: '#FF0000'
        };

        setImage(prev => prev ? {
          ...prev,
          annotations: [...prev.annotations, newMarker]
        } : null);
        break;
    }
  };

  const handleMouseMove = (event: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawing || !currentMeasurement) return;

    const canvas = canvasRef.current;
    if (!canvas) return;

    const rect = canvas.getBoundingClientRect();
    const x = (event.clientX - rect.left) / zoom - pan.x;
    const y = (event.clientY - rect.top) / zoom - pan.y;

    setCurrentMeasurement(prev => prev ? {
      ...prev,
      coordinates: { ...prev.coordinates!, x2: x, y2: y }
    } : null);
  };

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev * 1.2, 5));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev / 1.2, 0.5));
  };

  const handleReset = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setCurrentTool('SELECT');
    setCurrentMeasurement(null);
    setCurrentAnnotation(null);
    setSelectedItem(null);
  };

  const handleSave = () => {
    if (image) {
      console.log('Saving image analysis:', image);
      // Here you would typically send the data to your backend
    }
  };

  const handleExport = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const link = document.createElement('a');
    link.download = `${image?.filename || 'ultrasound'}_analyzed.png`;
    link.href = canvas.toDataURL();
    link.click();
  };

  const deleteMeasurement = (id: string) => {
    setImage(prev => prev ? {
      ...prev,
      measurements: prev.measurements.filter(m => m.id !== id)
    } : null);
  };

  const deleteAnnotation = (id: string) => {
    setImage(prev => prev ? {
      ...prev,
      annotations: prev.annotations.filter(a => a.id !== id)
    } : null);
  };

  const ToolButton: React.FC<{ tool: string; icon: React.ReactNode; label: string; active: boolean; onClick: () => void }> = ({
    tool, icon, label, active, onClick
  }) => (
    <button
      onClick={onClick}
      className={`flex items-center gap-2 px-3 py-2 rounded-lg transition-colors ${
        active 
          ? 'bg-blue-600 text-white' 
          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
      }`}
      title={label}
    >
      {icon}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );

  if (!image) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-600">Load an ultrasound image to begin analysis</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Ultrasound Image Analyzer</h1>
            <p className="text-gray-600">Analyze and measure ultrasound images</p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handleSave}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              Save
            </button>
            <button
              onClick={handleExport}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Tools Panel */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Tools</h3>
            <div className="space-y-2">
              <ToolButton
                tool="SELECT"
                icon={<MousePointer className="w-4 h-4" />}
                label="Select"
                active={currentTool === 'SELECT'}
                onClick={() => setCurrentTool('SELECT')}
              />
              <ToolButton
                tool="RULER"
                icon={<Ruler className="w-4 h-4" />}
                label="Ruler"
                active={currentTool === 'RULER'}
                onClick={() => setCurrentTool('RULER')}
              />
              <ToolButton
                tool="CIRCLE"
                icon={<Circle className="w-4 h-4" />}
                label="Circle"
                active={currentTool === 'CIRCLE'}
                onClick={() => setCurrentTool('CIRCLE')}
              />
              <ToolButton
                tool="RECTANGLE"
                icon={<Square className="w-4 h-4" />}
                label="Rectangle"
                active={currentTool === 'RECTANGLE'}
                onClick={() => setCurrentTool('RECTANGLE')}
              />
              <ToolButton
                tool="TEXT"
                icon={<Type className="w-4 h-4" />}
                label="Text"
                active={currentTool === 'TEXT'}
                onClick={() => setCurrentTool('TEXT')}
              />
              <ToolButton
                tool="MARKER"
                icon={<Circle className="w-4 h-4" />}
                label="Marker"
                active={currentTool === 'MARKER'}
                onClick={() => setCurrentTool('MARKER')}
              />
            </div>

            <div className="mt-6 pt-6 border-t border-gray-200">
              <h4 className="text-md font-semibold text-gray-900 mb-3">View Controls</h4>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleZoomIn}
                    className="p-2 bg-gray-100 rounded hover:bg-gray-200"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                  <span className="text-sm text-gray-600">{(zoom * 100).toFixed(0)}%</span>
                  <button
                    onClick={handleZoomOut}
                    className="p-2 bg-gray-100 rounded hover:bg-gray-200"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                </div>
                <button
                  onClick={handleReset}
                  className="w-full p-2 bg-gray-100 rounded hover:bg-gray-200 flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset View
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Image Canvas */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow-md p-6">
            <div className="relative">
              <canvas
                ref={canvasRef}
                width={image.width}
                height={image.height}
                className="border border-gray-300 rounded cursor-crosshair"
                onClick={handleCanvasClick}
                onMouseMove={handleMouseMove}
                style={{
                  maxWidth: '100%',
                  height: 'auto',
                  transform: `scale(${zoom}) translate(${pan.x}px, ${pan.y}px)`
                }}
              />
              <img
                ref={imageRef}
                src={image.src}
                alt="Ultrasound"
                className="hidden"
                onLoad={() => drawCanvas()}
              />
            </div>
          </div>
        </div>

        {/* Measurements Panel */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow-md p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Measurements</h3>
            <div className="space-y-3">
              {image.measurements.map((measurement) => (
                <div key={measurement.id} className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{measurement.label}</p>
                      <p className="text-sm text-gray-600">{measurement.value} {measurement.unit}</p>
                    </div>
                    <button
                      onClick={() => deleteMeasurement(measurement.id)}
                      className="text-red-600 hover:text-red-800 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <h3 className="text-lg font-semibold text-gray-900 mt-6 mb-4">Annotations</h3>
            <div className="space-y-3">
              {image.annotations.map((annotation) => (
                <div key={annotation.id} className="p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{annotation.type}</p>
                      <p className="text-sm text-gray-600">{annotation.content}</p>
                    </div>
                    <button
                      onClick={() => deleteAnnotation(annotation.id)}
                      className="text-red-600 hover:text-red-800 p-1"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UltrasoundImageAnalyzer; 
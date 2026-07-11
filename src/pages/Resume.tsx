import { useState, useRef } from 'react';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { motion } from 'framer-motion';
import { UploadCloud, FileText, CheckCircle2, AlertTriangle, Sparkles, X, Loader2 } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { analyzeResume } from '@/lib/gemini';
import { useNavigate } from 'react-router-dom';
import * as pdfjsLib from 'pdfjs-dist';
import pdfWorker from 'pdfjs-dist/build/pdf.worker.mjs?url';

// Set up pdfjs worker using Vite's native URL import
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfWorker;

export default function ResumeAnalyzer() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { profile, resumeData, setResumeData } = useStore();
  
  const [isUploaded, setIsUploaded] = useState(!!resumeData);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [showManualPaste, setShowManualPaste] = useState(false);
  const [manualText, setManualText] = useState('');

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsAnalyzing(true);
    setError('');

    try {
      let text = '';
      if (file.type === 'application/pdf') {
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ 
          data: arrayBuffer,
          standardFontDataUrl: `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/standard_fonts/`,
          cMapUrl: `//unpkg.com/pdfjs-dist@${pdfjsLib.version}/cmaps/`,
          cMapPacked: true,
        }).promise;
        console.log(`Loaded PDF with ${pdf.numPages} pages.`);
        let fullText = '';
        for (let i = 1; i <= pdf.numPages; i++) {
          const page = await pdf.getPage(i);
          const content = await page.getTextContent();
          console.log(`Page ${i} content items:`, content.items.length);
          const pageText = content.items.map((item: any) => item.str).join(' ');
          fullText += pageText + '\n';
        }
        console.log("Extracted PDF Text Length:", fullText.length);
        console.log("Extracted PDF Text Preview:", fullText.substring(0, 100));
        text = fullText;
      } else if (file.type === 'text/plain') {
        text = await file.text();
      } else {
        throw new Error("Unsupported file type. Please upload a PDF or TXT file.");
      }

      if (text.trim().length < 50) {
        throw new Error("Could not extract enough readable text. If this is an image-based PDF or scan, please upload a text-based PDF (e.g., exported from Word/Google Docs) or a .txt file instead.");
      }

      // Send to AI for analysis
      const analysis = await analyzeResume(text, profile.targetRole);
      
      const newResumeData = {
        text: text,
        role: analysis.role || 'Unknown Role',
        experience: analysis.experience || 'Unknown',
        strengths: analysis.strengths || [],
        weaknesses: analysis.weaknesses || [],
        advice: analysis.advice || 'Keep practicing!',
        filename: file ? file.name : 'pasted_resume.txt'
      };

      setResumeData(newResumeData);
      setIsUploaded(true);
      setShowManualPaste(false);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Failed to analyze resume. Make sure it's a valid text-based PDF.");
    } finally {
      setIsAnalyzing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleManualSubmit = () => {
    if (manualText.trim().length < 50) {
      setError("Please paste at least 50 characters of your resume.");
      return;
    }
    // Create a fake file object to reuse the same upload flow
    const fakeFile = new File([manualText], "pasted_resume.txt", { type: 'text/plain' });
    handleFileUpload({ target: { files: [fakeFile] } } as any);
  };

  const handleClear = () => {
    setResumeData(null);
    setIsUploaded(false);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 p-4">
      
      <div>
        <h1 className="text-3xl font-display font-bold flex items-center gap-3">
          <FileText className="text-accent" /> Resume Analyzer
        </h1>
        <p className="text-muted mt-2">
          Upload your resume for AI analysis. We'll extract your skills and tailor your live mock interviews using our Context Agent.
        </p>
      </div>

      {!isUploaded && !isAnalyzing && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
          {!showManualPaste ? (
            <Card 
              className="border-dashed border-2 border-border/50 bg-secondary/20 p-16 flex flex-col items-center justify-center text-center hover:bg-secondary/40 transition-colors cursor-pointer" 
              onClick={() => fileInputRef.current?.click()}
            >
              <div className="w-20 h-20 rounded-full bg-accent/20 flex items-center justify-center mb-6 text-accent">
                <UploadCloud size={40} />
              </div>
              <h3 className="text-2xl font-bold mb-2">Upload your Resume</h3>
              <p className="text-muted mb-6">Supports PDF or TXT (Max 5MB)</p>
              <Button variant="secondary" className="gap-2">Select File</Button>
              <button 
                className="mt-6 text-sm text-accent hover:underline"
                onClick={(e) => { e.stopPropagation(); setShowManualPaste(true); setError(''); }}
              >
                Having trouble with PDF parsing? Paste text directly instead.
              </button>
              
              <input 
                type="file" 
                accept=".pdf,.txt" 
                className="hidden" 
                ref={fileInputRef}
                onChange={handleFileUpload}
              />
            </Card>
          ) : (
            <Card className="bg-secondary/20 p-6 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xl font-bold">Paste Resume Text</h3>
                <button onClick={() => setShowManualPaste(false)} className="text-muted hover:text-white"><X size={20}/></button>
              </div>
              <textarea 
                className="w-full h-64 bg-background/50 border border-border/50 rounded-xl p-4 text-white resize-none focus:outline-none focus:border-accent"
                placeholder="Paste the full text of your resume here..."
                value={manualText}
                onChange={(e) => setManualText(e.target.value)}
              />
              <div className="flex justify-end gap-3">
                <Button variant="secondary" onClick={() => setShowManualPaste(false)}>Cancel</Button>
                <Button onClick={handleManualSubmit}>Analyze Resume</Button>
              </div>
            </Card>
          )}
          
          {error && (
            <div className="p-4 bg-danger/10 border border-danger/30 text-danger rounded-lg flex items-center gap-2">
              <AlertTriangle size={18} /> {error}
            </div>
          )}
        </motion.div>
      )}

      {isAnalyzing && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-20">
          <Loader2 className="w-16 h-16 text-accent animate-spin mb-6" />
          <h3 className="text-xl font-bold animate-pulse">AI Agent is analyzing your resume...</h3>
          <p className="text-muted mt-2">Extracting your background and mapping it to {profile.targetRole}.</p>
        </motion.div>
      )}

      {isUploaded && resumeData && (
        <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Left Column - Resume Summary */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="bg-secondary/30 relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3">
                <button onClick={handleClear} className="text-muted hover:text-white transition-colors" title="Remove Resume">
                  <X size={20} />
                </button>
              </div>
              <div className="w-12 h-12 rounded-lg bg-accent/20 flex items-center justify-center mb-4 text-accent">
                <FileText size={24} />
              </div>
              <h3 className="font-bold text-lg truncate pr-6" title={resumeData.filename}>{resumeData.filename}</h3>
              <p className="text-sm text-success font-medium mt-1">Successfully Parsed</p>
              
              <div className="mt-6 space-y-3 border-t border-border/50 pt-4">
                <div>
                  <p className="text-xs text-muted uppercase">Detected Role</p>
                  <p className="font-medium text-white/90">{resumeData.role}</p>
                </div>
                <div>
                  <p className="text-xs text-muted uppercase">Experience</p>
                  <p className="font-medium text-white/90">{resumeData.experience}</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Right Column - Analysis Results */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="border-accent/30 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-highlight/20 rounded-full blur-3xl -z-10" />
              
              <div className="flex items-center gap-2 mb-6">
                <Sparkles className="text-highlight" />
                <h3 className="text-xl font-bold">AI Analysis Complete</h3>
              </div>

              <div className="space-y-6">
                <div>
                  <h4 className="text-sm font-bold text-success flex items-center gap-2 mb-3">
                    <CheckCircle2 size={16} /> Verified Strengths
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {resumeData.strengths.map((str: string, i: number) => (
                      <span key={i} className="px-3 py-1.5 rounded-lg bg-success/10 border border-success/20 text-sm">
                        {str}
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-warning flex items-center gap-2 mb-3">
                    <AlertTriangle size={16} /> Missing Keywords / Weaknesses
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {resumeData.weaknesses.map((weak: string, i: number) => (
                      <span key={i} className="px-3 py-1.5 rounded-lg bg-warning/10 border border-warning/20 text-sm">
                        {weak}
                      </span>
                    ))}
                    {resumeData.weaknesses.length === 0 && (
                      <span className="text-sm text-muted">No major weaknesses found for this role!</span>
                    )}
                  </div>
                  <p className="text-sm text-muted mt-3">
                    {resumeData.advice}
                  </p>
                </div>
              </div>
              
              <div className="mt-8 border-t border-border/50 pt-6">
                <p className="text-sm text-muted mb-4">
                  The **Context Agent** will now use this resume during your next Live Interview to ask targeted questions about your past experience.
                </p>
                <Button onClick={() => navigate('/dashboard/setup')} className="w-full sm:w-auto shadow-accent/25 hover:shadow-accent/40">
                  Setup Interview with Resume Context
                </Button>
              </div>
            </Card>
          </div>

        </motion.div>
      )}

    </div>
  );
}

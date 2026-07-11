import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';
import { Star, Zap, CheckCircle, XCircle } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useNavigate } from 'react-router-dom';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

export default function Feedback() {
  const navigate = useNavigate();
  const history = useStore((state) => state.history);

  if (history.length === 0) {
    return (
      <div className="max-w-md mx-auto text-center py-20 space-y-6">
        <div className="w-16 h-16 rounded-full bg-accent/10 border border-accent/20 flex items-center justify-center text-accent mx-auto">
          <Star size={32} />
        </div>
        <div>
          <h2 className="text-2xl font-bold font-display">No Reports Available</h2>
          <p className="text-muted text-sm mt-2">You haven't completed any mock interviews yet. Start your first session to view a detailed performance breakdown.</p>
        </div>
        <Button onClick={() => navigate('/dashboard/setup')}>Start Mock Interview</Button>
      </div>
    );
  }

  const latest = history[0];

  // Map skills to Recharts radar chart format
  const radarData = latest.skills.map(skill => ({
    subject: skill.subject,
    A: skill.score,
    fullMark: 100
  }));

  const handleDownloadPDF = async () => {
    const input = document.getElementById('report-content');
    if (!input) return;

    try {
      const canvas = await html2canvas(input, {
        scale: 2,
        backgroundColor: '#0D0D15',
        windowWidth: 1200,
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'p',
        unit: 'mm',
        format: 'a4',
      });
      
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      
      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`InterviewIQ_Report_${latest.id}.pdf`);
    } catch (error) {
      console.error("Error generating PDF", error);
      alert("Failed to generate PDF. Please try again.");
    }
  };

  return (
    <div id="report-content" className="max-w-6xl mx-auto space-y-8 p-4">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-secondary text-muted text-xs mb-3 border border-border">
            Session ID: {latest.id}
          </div>
          <h1 className="text-3xl font-display font-bold">Feedback Report</h1>
          <p className="text-muted mt-1">{latest.role} Mock Interview ({latest.type})</p>
        </div>
        <div className="text-right flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
          <Button onClick={handleDownloadPDF} variant="outline" className="gap-2">Download PDF</Button>
          <div className="text-center bg-card border border-border rounded-xl p-3 px-6 shadow-xl">
            <p className="text-xs text-muted uppercase tracking-wider font-bold mb-1">Overall Score</p>
            <p className="text-3xl font-bold text-highlight">{latest.score}<span className="text-lg text-muted">/100</span></p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Radar Chart - MAIN SECTION (Col span 2) */}
        <Card className="lg:col-span-2 flex flex-col items-center justify-center p-8">
          <h3 className="font-bold mb-6 w-full text-left font-display">Skill Breakdown</h3>
          <div className="w-full h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.08)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#9ca3af', fontSize: 12, fontWeight: 500 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar name="Score" dataKey="A" stroke="#6366f1" fill="#6366f1" fillOpacity={0.4} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Strengths & Weaknesses - SIDE SECTION (Col span 1) */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="border-success/20 bg-success/[0.02]">
            <h3 className="text-sm font-bold flex items-center gap-2 text-success mb-4 uppercase tracking-wider"><CheckCircle size={16}/> Core Strengths</h3>
            <ul className="space-y-4">
              {latest.strengths.map((str, idx) => (
                <li key={idx} className="flex gap-3">
                  <div className="mt-0.5 shrink-0"><Star size={16} className="text-success" /></div>
                  <div>
                    <p className="font-bold text-sm">Key Strength #{idx + 1}</p>
                    <p className="text-xs text-white/70 mt-0.5">{str}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>

          <Card className="border-warning/20 bg-warning/[0.02]">
            <h3 className="text-sm font-bold flex items-center gap-2 text-warning mb-4 uppercase tracking-wider"><XCircle size={16}/> Focus Areas</h3>
            <ul className="space-y-4">
              {latest.weaknesses.map((weak, idx) => (
                <li key={idx} className="flex gap-3">
                  <div className="mt-0.5 shrink-0"><Zap size={16} className="text-warning" /></div>
                  <div>
                    <p className="font-bold text-sm">Improvement Topic #{idx + 1}</p>
                    <p className="text-xs text-white/70 mt-0.5">{weak}</p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>

      {/* Coach Advice */}
      <Card className="bg-gradient-to-r from-accent/20 to-highlight/20 border-accent/20 p-8">
        <h2 className="text-xl font-bold mb-3 font-display">Coach's Practice Plan</h2>
        <p className="text-sm text-white/90 leading-relaxed max-w-4xl">
          {latest.advice}
        </p>
        <Button onClick={() => navigate('/dashboard/coach')} className="mt-5">Consult AI Coach</Button>
      </Card>
    </div>
  );
}

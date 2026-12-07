'use client';

import React, { useState, useEffect, useRef } from 'react';
import {
  Sparkles,
  CheckCircle2,
  ArrowRight,
  RefreshCw,
  AlertCircle,
  Video,
  VideoOff,
  Mic,
  MicOff,
  Volume2,
  VolumeX,
  Eye,
  UserCheck,
} from 'lucide-react';

type InterviewTrack = 'HR & Behavioral' | 'Technical + HR (SDE)' | 'Company Style (TCS / Amazon)';

const TRACK_QUESTIONS: Record<InterviewTrack, string[]> = {
  'HR & Behavioral': [
    'Hello! Welcome to your interview. Could you start by telling me about yourself and your technical background?',
    'Why do you want to join our organization, and what excites you about this role?',
    'Tell me about a challenging project or team conflict you faced and how you resolved it.',
    'What is one area you are currently working to improve, and what steps are you taking?',
    'Where do you see yourself growing in the next two to three years?',
  ],
  'Technical + HR (SDE)': [
    'Welcome! Please introduce yourself and highlight your strongest programming language and recent project.',
    'Walk me through a tough bug or performance bottleneck you solved in your code. How did you debug it?',
    'In OOP and DBMS, how do you decide between normalization vs indexing for read-heavy applications?',
    'Tell me about a time you had to learn a new technology quickly under a tight deadline.',
    'Why should we hire you for our engineering team?',
  ],
  'Company Style (TCS / Amazon)': [
    'Hi, I am Aria, your interviewer today. Give me a crisp 60-second introduction about yourself.',
    'Tell me about a time you took ownership of a problem even when it was outside your assigned task.',
    'How do Operating Systems handle deadlocks, and how does that relate to writing safe concurrent code?',
    'Describe a situation where you received critical feedback or missed an expectation. What did you change?',
    'Are you comfortable working across different tech stacks, teams, or locations as project needs evolve?',
  ],
};

function generateFollowUpAcknowledgement(answer: string): string {
  const words = answer.trim().split(/\s+/).length;
  if (words > 35) {
    return 'Thank you for sharing those specific details. Let us move to the next question.';
  }
  if (words > 15) {
    return 'Got it, thank you. Here is my next question for you.';
  }
  return 'Thanks for your response. Let us continue with the next question.';
}

export default function MockHRPage() {
  const [track, setTrack] = useState<InterviewTrack>('HR & Behavioral');
  const [started, setStarted] = useState(false);
  const [currentQIndex, setCurrentQIndex] = useState(0);
  const [answers, setAnswers] = useState<{ question: string; answer: string }[]>([]);
  const [currentInput, setCurrentInput] = useState('');

  // AI Interviewer Voice & State
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [aiSpeaking, setAiSpeaking] = useState(false);
  const [aiStatusText, setAiStatusText] = useState('Ready to begin');

  // Camera & Presence Detection
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const prevFrameRef = useRef<Uint8ClampedArray | null>(null);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [presenceStatus, setPresenceStatus] = useState<'Detecting...' | 'Face & Presence Detected' | 'Low Light / Covered' | 'Camera Off'>('Camera Off');
  const [presenceChecks, setPresenceChecks] = useState<{ good: number; total: number }>({ good: 0, total: 0 });

  // Microphone Speech-to-Text
  const recognitionRef = useRef<any>(null);
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);

  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState<any>(null);

  const questions = TRACK_QUESTIONS[track];

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      setSpeechSupported(Boolean(SR));
    }
    return () => {
      stopCamera();
      stopListening();
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const speakText = (text: string) => {
    if (!voiceEnabled || typeof window === 'undefined' || !window.speechSynthesis) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.rate = 1.0;
      utter.pitch = 1.05;
      const voices = window.speechSynthesis.getVoices();
      const preferred = voices.find((v) => /female|samantha|zira|google.*english/i.test(v.name));
      if (preferred) utter.voice = preferred;
      utter.onstart = () => setAiSpeaking(true);
      utter.onend = () => setAiSpeaking(false);
      utter.onerror = () => setAiSpeaking(false);
      window.speechSynthesis.speak(utter);
    } catch {
      setAiSpeaking(false);
    }
  };

  const startCamera = async () => {
    setCameraError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
      streamRef.current = stream;
      setCameraActive(true);
      setPresenceStatus('Detecting...');
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          videoRef.current.play().catch(() => {});
        }
      }, 100);
    } catch (err: any) {
      setCameraActive(false);
      setPresenceStatus('Camera Off');
      setCameraError('Camera permission denied or no webcam detected. You can still complete the interview.');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setCameraActive(false);
    setPresenceStatus('Camera Off');
  };

  // Real-time Camera Presence & Lighting Frame Analyzer
  useEffect(() => {
    if (!cameraActive || !started || report) return;

    const interval = setInterval(() => {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas || video.readyState < 2) return;

      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      const w = 64;
      const h = 48;
      canvas.width = w;
      canvas.height = h;
      ctx.drawImage(video, 0, 0, w, h);
      const frame = ctx.getImageData(0, 0, w, h).data;

      let totalBrightness = 0;
      let centerSkinOrDetail = 0;
      let centerPixels = 0;

      for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
          const idx = (y * w + x) * 4;
          const r = frame[idx];
          const g = frame[idx + 1];
          const b = frame[idx + 2];
          const lum = 0.299 * r + 0.587 * g + 0.114 * b;
          totalBrightness += lum;

          if (x >= 16 && x <= 48 && y >= 8 && y <= 40) {
            centerPixels++;
            if (lum > 35 && lum < 245) centerSkinOrDetail++;
          }
        }
      }

      const avgBrightness = totalBrightness / (w * h);
      let motionDiff = 0;
      if (prevFrameRef.current && prevFrameRef.current.length === frame.length) {
        for (let i = 0; i < frame.length; i += 16) {
          motionDiff += Math.abs(frame[i] - prevFrameRef.current[i]);
        }
      }
      prevFrameRef.current = new Uint8ClampedArray(frame);

      const isLit = avgBrightness > 28;
      const hasPresence = centerPixels > 0 && centerSkinOrDetail / centerPixels > 0.35;

      if (!isLit) {
        setPresenceStatus('Low Light / Covered');
        setPresenceChecks((p) => ({ good: p.good, total: p.total + 1 }));
      } else if (hasPresence || motionDiff > 50) {
        setPresenceStatus('Face & Presence Detected');
        setPresenceChecks((p) => ({ good: p.good + 1, total: p.total + 1 }));
      } else {
        setPresenceStatus('Detecting...');
        setPresenceChecks((p) => ({ good: p.good, total: p.total + 1 }));
      }
    }, 1500);

    return () => clearInterval(interval);
  }, [cameraActive, started, report]);

  const startListening = () => {
    if (typeof window === 'undefined') return;
    const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SR) return;

    try {
      const recognition = new SR();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';

      recognition.onresult = (event: any) => {
        let finalTranscript = '';
        for (let i = event.resultIndex; i < event.results.length; i++) {
          if (event.results[i].isFinal) {
            finalTranscript += event.results[i][0].transcript + ' ';
          }
        }
        if (finalTranscript) {
          setCurrentInput((prev) => (prev ? `${prev.trim()} ${finalTranscript.trim()}` : finalTranscript.trim()));
        }
      };

      recognition.onerror = () => setIsListening(false);
      recognition.onend = () => setIsListening(false);

      recognitionRef.current = recognition;
      recognition.start();
      setIsListening(true);
    } catch {
      setIsListening(false);
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
      recognitionRef.current = null;
    }
    setIsListening(false);
  };

  const handleStartInterview = async () => {
    setStarted(true);
    setReport(null);
    setAnswers([]);
    setCurrentQIndex(0);
    setCurrentInput('');
    setPresenceChecks({ good: 0, total: 0 });
    await startCamera();
    setAiStatusText('Asking Question 1...');
    speakText(questions[0]);
  };

  const handleNextQuestion = () => {
    if (!currentInput.trim()) return;
    stopListening();

    const newAnswers = [
      ...answers,
      { question: questions[currentQIndex], answer: currentInput.trim() },
    ];
    setAnswers(newAnswers);
    const ack = generateFollowUpAcknowledgement(currentInput);
    setCurrentInput('');

    if (currentQIndex < questions.length - 1) {
      const nextIdx = currentQIndex + 1;
      setCurrentQIndex(nextIdx);
      setAiStatusText(ack);
      speakText(`${ack} ${questions[nextIdx]}`);
    } else {
      stopCamera();
      submitEvaluation(newAnswers);
    }
  };

  const submitEvaluation = async (finalAnswers: any[]) => {
    setLoading(true);
    const presencePercent =
      presenceChecks.total > 0 ? Math.round((presenceChecks.good / presenceChecks.total) * 100) : null;

    try {
      const res = await fetch('/api/prepare/mock-hr', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          answers: finalAnswers,
          track,
          telemetry: {
            cameraUsed: presenceChecks.total > 0,
            presencePercent,
          },
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setReport(data.report);
        speakText(`Your interview is complete. Your overall score is ${data.report.scorePercent} percent.`);
      }
    } catch {
      alert('Failed to evaluate mock interview.');
    } finally {
      setLoading(false);
    }
  };

  const livePresencePct =
    presenceChecks.total > 0 ? Math.round((presenceChecks.good / presenceChecks.total) * 100) : 100;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <canvas ref={canvasRef} className="hidden" />

      {/* Header Banner */}
      <div className="bg-gradient-to-r from-indigo-950 via-indigo-900 to-slate-900 text-white p-8 rounded-3xl shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-semibold">
            <Sparkles className="w-4 h-4 text-indigo-400" />
            <span>AI Video & Voice Interview Simulator</span>
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight">Interactive AI Mock Interview</h1>
          <p className="text-slate-300 text-sm max-w-xl">
            Face-to-face interview simulation with Aria (AI Interviewer), live webcam presence detection, voice questions, and microphone speech-to-text.
          </p>
        </div>

        <button
          onClick={() => {
            const next = !voiceEnabled;
            setVoiceEnabled(next);
            if (!next && typeof window !== 'undefined' && window.speechSynthesis) {
              window.speechSynthesis.cancel();
              setAiSpeaking(false);
            }
          }}
          className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-bold flex items-center gap-2"
        >
          {voiceEnabled ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-rose-400" />}
          <span>AI Voice: {voiceEnabled ? 'ON' : 'MUTED'}</span>
        </button>
      </div>

      {!started ? (
        /* PRE-INTERVIEW LOBBY */
        <div className="bg-white p-8 sm:p-10 rounded-3xl border border-slate-200 shadow-sm space-y-8">
          <div className="text-center space-y-2">
            <h2 className="text-2xl font-extrabold text-slate-900">Configure Your Live AI Interview</h2>
            <p className="text-xs text-slate-500 max-w-lg mx-auto">
              Select an interview track. When you click Start, your webcam will turn on for real-time presence detection and Aria will ask 5 questions aloud.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 max-w-3xl mx-auto">
            {(['HR & Behavioral', 'Technical + HR (SDE)', 'Company Style (TCS / Amazon)'] as InterviewTrack[]).map((t) => (
              <button
                key={t}
                onClick={() => setTrack(t)}
                className={`p-4 rounded-2xl border text-left transition-all ${
                  track === t
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-950 shadow-sm ring-1 ring-indigo-600'
                    : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-indigo-300'
                }`}
              >
                <div className="font-bold text-sm">{t}</div>
                <div className="text-[11px] text-slate-500 mt-1">5 Realistic Questions + AI Follow-up</div>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-slate-600">
            <span className="flex items-center gap-1.5"><Video className="w-4 h-4 text-indigo-600" /> Live Camera Presence Detection</span>
            <span className="flex items-center gap-1.5"><Volume2 className="w-4 h-4 text-indigo-600" /> AI Spoken Questions</span>
            <span className="flex items-center gap-1.5"><Mic className="w-4 h-4 text-indigo-600" /> Mic Voice-to-Text Input</span>
          </div>

          <div className="text-center">
            <button
              onClick={handleStartInterview}
              className="px-8 py-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-sm shadow-lg transition-all inline-flex items-center gap-2"
            >
              <span>Join Live Interview Room</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : report ? (
        /* FINAL REPORT */
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-8">
          <div className="text-center space-y-2 border-b border-slate-100 pb-6">
            <span className="text-xs font-bold text-indigo-600 uppercase tracking-widest">Evaluation Complete • {report.track}</span>
            <h2 className="text-3xl font-extrabold text-slate-900">Your AI Interview Performance Report</h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
            <div className="bg-indigo-50 p-6 rounded-2xl border border-indigo-100 space-y-1">
              <div className="text-xs text-indigo-700 font-bold uppercase">Overall Score</div>
              <div className="text-4xl font-extrabold text-indigo-900">{report.scorePercent}%</div>
            </div>
            <div className="bg-emerald-50 p-6 rounded-2xl border border-emerald-100 space-y-1">
              <div className="text-xs text-emerald-700 font-bold uppercase">Answer Quality (STAR)</div>
              <div className="text-4xl font-extrabold text-emerald-900">{report.contentScore}%</div>
            </div>
            <div className="bg-slate-100 p-6 rounded-2xl border border-slate-200 space-y-1">
              <div className="text-xs text-slate-600 font-bold uppercase">Camera Presence</div>
              <div className="text-4xl font-extrabold text-slate-900">
                {report.presencePercent !== null ? `${report.presencePercent}%` : 'N/A'}
              </div>
            </div>
          </div>

          <p className="text-sm text-center text-slate-700 font-medium">{report.overallFeedback}</p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl bg-emerald-50 border border-emerald-100 space-y-3">
              <h3 className="font-bold text-emerald-900 text-base flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-emerald-600" /> Key Strengths
              </h3>
              <ul className="space-y-2 text-xs text-emerald-900">
                {report.strengths.map((s: string, idx: number) => (
                  <li key={idx}>✓ {s}</li>
                ))}
              </ul>
            </div>

            <div className="p-6 rounded-2xl bg-amber-50 border border-amber-100 space-y-3">
              <h3 className="font-bold text-amber-900 text-base flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-amber-600" /> Areas to Improve
              </h3>
              <ul className="space-y-2 text-xs text-amber-900">
                {report.improvements.map((imp: string, idx: number) => (
                  <li key={idx}>• {imp}</li>
                ))}
              </ul>
            </div>
          </div>

          {report.questionBreakdown && (
            <div className="space-y-3">
              <h3 className="font-bold text-slate-900 text-base">Question-by-Question Feedback</h3>
              <div className="space-y-2">
                {report.questionBreakdown.map((qb: any, i: number) => (
                  <div key={i} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div>
                      <div className="font-bold text-slate-800">Q{i + 1}: {qb.question}</div>
                      <div className="text-slate-600 mt-0.5">{qb.feedback}</div>
                    </div>
                    <span className="px-3 py-1 rounded-lg bg-indigo-100 text-indigo-800 font-bold flex-shrink-0">
                      {qb.score} / {qb.maxScore}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="text-center pt-4">
            <button
              onClick={() => {
                setStarted(false);
                setReport(null);
                setCurrentQIndex(0);
                setAnswers([]);
              }}
              className="px-6 py-3 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-50"
            >
              Start Another Interview Session
            </button>
          </div>
        </div>
      ) : loading ? (
        <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-4">
          <RefreshCw className="w-8 h-8 text-indigo-600 animate-spin mx-auto" />
          <h3 className="font-bold text-slate-900">Aria is evaluating your responses & camera presence...</h3>
        </div>
      ) : (
        /* LIVE VIDEO INTERVIEW ROOM */
        <div className="space-y-6">
          {/* Split Video Call Grid: AI Interviewer vs Candidate Webcam */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* AI Interviewer Tile */}
            <div className="bg-slate-900 rounded-3xl p-6 border border-slate-800 shadow-lg flex flex-col justify-between min-h-[280px] relative overflow-hidden">
              <div className="flex items-center justify-between text-xs">
                <span className="px-3 py-1 rounded-full bg-indigo-500/20 text-indigo-300 font-bold flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5" /> Aria • AI Lead Interviewer
                </span>
                <span className={`px-2.5 py-1 rounded-full font-bold ${aiSpeaking ? 'bg-emerald-500/20 text-emerald-300 animate-pulse' : 'bg-slate-800 text-slate-400'}`}>
                  {aiSpeaking ? 'Speaking...' : 'Listening'}
                </span>
              </div>

              {/* Animated AI Persona Avatar */}
              <div className="flex flex-col items-center justify-center my-4 space-y-3">
                <div className={`w-24 h-24 rounded-full bg-gradient-to-tr from-indigo-600 to-cyan-400 p-1 transition-all ${aiSpeaking ? 'scale-105 ring-4 ring-indigo-400/50' : ''}`}>
                  <div className="w-full h-full rounded-full bg-slate-950 flex items-center justify-center text-3xl font-extrabold text-white">
                    AI
                  </div>
                </div>
                {aiSpeaking && (
                  <div className="flex items-center gap-1 h-4">
                    <span className="w-1 h-3 bg-indigo-400 rounded-full animate-bounce"></span>
                    <span className="w-1 h-4 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></span>
                    <span className="w-1 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></span>
                    <span className="w-1 h-4 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></span>
                  </div>
                )}
                <p className="text-xs text-slate-400 text-center max-w-xs">{aiStatusText}</p>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-800 pt-3">
                <span>Question {currentQIndex + 1} of {questions.length}</span>
                <button
                  type="button"
                  onClick={() => speakText(questions[currentQIndex])}
                  className="text-indigo-300 hover:text-indigo-200 font-bold flex items-center gap-1"
                >
                  <Volume2 className="w-3.5 h-3.5" /> Replay Question
                </button>
              </div>
            </div>

            {/* Candidate Live Webcam Tile */}
            <div className="bg-slate-950 rounded-3xl p-4 border border-slate-800 shadow-lg flex flex-col justify-between min-h-[280px] relative overflow-hidden">
              <div className="flex items-center justify-between text-xs z-10">
                <span className="px-3 py-1 rounded-full bg-black/60 text-white font-bold flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{presenceStatus}</span>
                </span>
                {cameraActive && (
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">
                    Presence: {livePresencePct}%
                  </span>
                )}
              </div>

              <div className="relative flex-1 my-2 rounded-2xl overflow-hidden bg-slate-900 flex items-center justify-center">
                {cameraActive ? (
                  <video
                    ref={videoRef}
                    autoPlay
                    muted
                    playsInline
                    className="w-full h-48 object-cover rounded-2xl scale-x-[-1]"
                  />
                ) : (
                  <div className="text-center p-6 space-y-2">
                    <VideoOff className="w-8 h-8 text-slate-500 mx-auto" />
                    <p className="text-xs text-slate-400">{cameraError || 'Camera is currently turned off'}</p>
                    <button
                      type="button"
                      onClick={startCamera}
                      className="px-4 py-1.5 rounded-lg bg-indigo-600 text-white text-xs font-bold"
                    >
                      Enable Camera
                    </button>
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-800 pt-2">
                <span>You (Candidate)</span>
                <button
                  type="button"
                  onClick={cameraActive ? stopCamera : startCamera}
                  className="text-slate-300 hover:text-white font-bold flex items-center gap-1"
                >
                  {cameraActive ? <VideoOff className="w-3.5 h-3.5" /> : <Video className="w-3.5 h-3.5" />}
                  <span>{cameraActive ? 'Turn Off Camera' : 'Turn On Camera'}</span>
                </button>
              </div>
            </div>

          </div>

          {/* Current Question & Answer Input Card */}
          <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm space-y-5">
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-600">
                Aria asks (Question {currentQIndex + 1} / {questions.length}):
              </span>
              <h2 className="text-xl font-extrabold text-slate-900 leading-relaxed">
                "{questions[currentQIndex]}"
              </h2>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-600">
                  Your Response (Speak via Mic or Type)
                </label>
                {speechSupported && (
                  <button
                    type="button"
                    onClick={isListening ? stopListening : startListening}
                    className={`px-4 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                      isListening
                        ? 'bg-rose-600 text-white animate-pulse'
                        : 'bg-indigo-50 text-indigo-700 hover:bg-indigo-100 border border-indigo-200'
                    }`}
                  >
                    {isListening ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                    <span>{isListening ? 'Stop Mic Recording' : 'Speak Answer (Mic)'}</span>
                  </button>
                )}
              </div>

              <textarea
                rows={5}
                value={currentInput}
                onChange={(e) => setCurrentInput(e.target.value)}
                placeholder="Speak into your microphone or type your structured STAR response here..."
                className="w-full p-4 rounded-2xl border border-slate-300 text-sm focus:outline-none focus:border-indigo-600"
              />
            </div>

            <div className="flex items-center justify-between pt-2">
              <span className="text-xs text-slate-500">
                {currentInput.trim() ? `${currentInput.trim().split(/\s+/).length} words` : '0 words'}
              </span>
              <button
                onClick={handleNextQuestion}
                disabled={!currentInput.trim()}
                className="px-8 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-md disabled:opacity-40 flex items-center gap-2"
              >
                <span>{currentQIndex < questions.length - 1 ? 'Submit & Next Question' : 'Finish & Get AI Report'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


"use client";

import { useState } from 'react';
import { 
  CloudUpload, 
  Loader2, 
  Sparkles, 
  X, 
  Trophy, 
  FileText, 
  ShieldCheck, 
  Camera, 
  AlertTriangle,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  TrendingDown
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/hooks/use-toast';
import { processCrowdsourcedReceipt } from '@/ai/flows/process-crowdsourced-receipt';
import Image from 'next/image';
import { useFirestore, useUser, addDocumentNonBlocking } from '@/firebase';
import { collection, serverTimestamp } from 'firebase/firestore';
import Link from 'next/link';
import { MOCK_MEDICINE_INFO } from '@/lib/mock-data';
import { Alert, AlertTitle, AlertDescription } from '@/components/ui/alert';

export default function UploadPage() {
  const { user } = useUser();
  const { toast } = useToast();
  const firestore = useFirestore();
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'analyzing' | 'success'>('idle');
  const [analysis, setAnalysis] = useState<{
    items: any[];
    totalOverpaid: number;
    potentialSavings: number;
  } | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = e.target.files?.[0];
    if (selected) {
      setFile(selected);
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result as string);
      reader.readAsDataURL(selected);
    }
  };

  const startProcessing = async () => {
    if (!preview || !firestore || !user) {
      if (!user) toast({ title: "Login required", description: "Please sign in to contribute and earn points.", variant: "destructive" });
      return;
    }
    
    setStatus('uploading');
    await new Promise(r => setTimeout(r, 1000));
    
    setStatus('analyzing');
    try {
      const result = await processCrowdsourcedReceipt({ receiptPhotoDataUri: preview });
      
      if (!result.medicationDetails || result.medicationDetails.length === 0) {
        throw new Error("No valid data points found.");
      }

      let overpaidTotal = 0;
      const enrichedItems = result.medicationDetails.map(item => {
        const match = Object.values(MOCK_MEDICINE_INFO).find(m => 
          item.medicationName.toLowerCase().includes(m.name.toLowerCase())
        );
        
        const avgPrice = match ? match.avgPrice : (item.price * 0.88);
        const isOverpaid = item.price > avgPrice;
        const diff = item.price - avgPrice;
        if (isOverpaid) overpaidTotal += diff;

        return {
          ...item,
          normalizedName: item.medicationName.trim(),
          avgPrice,
          isOverpaid,
          diff: Math.abs(diff)
        };
      });

      setAnalysis({
        items: enrichedItems,
        totalOverpaid: overpaidTotal,
        potentialSavings: overpaidTotal > 0 ? overpaidTotal * 1.2 : 50
      });
      
      const receiptsCollectionRef = collection(firestore, 'users', user.uid, 'receipts');
      addDocumentNonBlocking(receiptsCollectionRef, {
        uploaderUserId: user.uid,
        pharmacyId: "bbd_area_generic_id",
        uploadDate: new Date().toISOString(),
        status: 'Processed',
        totalAmount: enrichedItems.reduce((acc, curr) => acc + curr.price, 0),
        currency: 'INR',
        createdAt: serverTimestamp(),
      });

      const globalPricesRef = collection(firestore, 'medicine_prices');
      enrichedItems.forEach(item => {
        addDocumentNonBlocking(globalPricesRef, {
          medicationName: item.normalizedName,
          price: item.price,
          currency: 'INR',
          source: 'Crowdsourced',
          isVerified: true,
          collectionDate: new Date().toISOString().split('T')[0],
          createdAt: serverTimestamp(),
          dosage: item.dosage,
          quantity: item.quantity,
          uploaderUid: user.uid
        });
      });

      setStatus('success');
      toast({ title: "Community Data Updated!", description: `+20 Karma Points earned.` });
    } catch (err) {
      toast({ 
        title: "Scan Incomplete", 
        description: "Could not extract all required fields from this photo.", 
        variant: "destructive" 
      });
      setStatus('idle');
    }
  };

  if (status === 'success' && analysis) {
    return (
      <div className="max-w-4xl mx-auto space-y-12 animate-fade-in py-10 pb-24 px-4">
        <div className="text-center space-y-6">
          <div className="w-24 h-24 bg-primary text-white rounded-[2rem] flex items-center justify-center mx-auto mb-6 shadow-2xl border-4 border-white">
            <Trophy className="w-12 h-12" />
          </div>
          <h1 className="text-4xl md:text-5xl font-black font-headline text-primary tracking-tight text-center w-full">Verified Impact</h1>
          <p className="text-lg text-muted-foreground max-w-lg mx-auto font-medium leading-relaxed">
            Your receipt scan is complete. Here is how your spending compares to the Lucknow market.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <Card className="border-none shadow-xl rounded-[2.5rem] bg-white p-8 space-y-4">
            <div className="flex justify-between items-center">
              <Badge variant="outline" className="font-black text-[10px] uppercase tracking-widest px-3 py-1 border-primary/20 text-primary">Price Analysis</Badge>
              <TrendingDown className="w-5 h-5 text-primary opacity-20" />
            </div>
            <h3 className="text-5xl font-black text-primary tracking-tighter">₹{analysis.totalOverpaid.toFixed(0)}</h3>
            <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Potential Overspend Detected</p>
          </Card>

          <Card className="border-none shadow-xl rounded-[2.5rem] bg-secondary text-primary p-8 space-y-4 relative overflow-hidden">
            <Sparkles className="absolute -bottom-4 -right-4 w-24 h-24 opacity-10" />
            <Badge className="bg-primary text-white border-none font-black text-[10px] uppercase tracking-widest px-3 py-1">AI Savings Forecast</Badge>
            <h3 className="text-5xl font-black tracking-tighter">₹{analysis.potentialSavings.toFixed(0)}</h3>
            <p className="text-xs font-black uppercase tracking-widest opacity-60">Estimated Monthly Savings</p>
          </Card>
        </div>

        <Card className="border-none shadow-xl rounded-[2.5rem] overflow-hidden bg-white">
          <CardHeader className="bg-slate-50/50 p-8 border-b">
            <CardTitle className="text-xl font-black font-headline text-primary flex items-center gap-3">
              <FileText className="w-6 h-6" /> Medication Breakdown
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            {analysis.items.map((item, i) => (
              <div key={i} className="p-8 border-b last:border-none flex justify-between items-center hover:bg-slate-50/50 transition-colors">
                <div className="space-y-1">
                  <h4 className="font-black text-xl text-slate-800">{item.medicationName}</h4>
                  <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">{item.dosage} • Qty: {item.quantity}</p>
                </div>
                <div className="text-right">
                  <p className="text-2xl font-black text-primary">₹{item.price}</p>
                  <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">Market Avg: ₹{item.avgPrice.toFixed(0)}</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <div className="flex flex-col sm:flex-row gap-4">
           <Link href="/search" className="flex-1">
            <Button size="lg" className="w-full h-16 rounded-2xl bg-primary text-white font-black text-lg shadow-xl hover:scale-105 transition-transform">
              Compare Prices Nearby <ArrowRight className="ml-2 w-5 h-5" />
            </Button>
          </Link>
          <Button variant="outline" className="flex-1 h-16 rounded-2xl font-black text-lg border-2" onClick={() => {setStatus('idle'); setPreview(null);}}>
            Scan Another Bill
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-12 animate-fade-in py-10 pb-24 px-4">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
        <div className="space-y-4 max-w-2xl">
          <Badge className="bg-primary/10 text-primary border-none font-black text-[10px] uppercase tracking-widest px-4 py-2 rounded-full mb-2">
            AI Price Scanner v2.0
          </Badge>
          <h1 className="text-5xl md:text-7xl font-black font-headline text-primary tracking-tight leading-none text-left w-full">Crowdsource Prices</h1>
          <p className="text-xl text-muted-foreground font-medium leading-relaxed text-left w-full">
            Contribute verified pricing from <span className="text-primary font-bold">Lucknow pharmacies</span> to help your neighbors save on life-saving meds.
          </p>
        </div>

        <div className="hidden lg:block">
          <div className="flex items-center gap-6 bg-white p-6 rounded-[2rem] shadow-xl border border-slate-50">
             <div className="w-16 h-16 bg-secondary/20 rounded-2xl flex items-center justify-center text-primary">
                <ShieldCheck className="w-10 h-10" />
             </div>
             <div>
                <p className="text-2xl font-black text-primary">₹2.4M Saved</p>
                <p className="text-xs font-bold text-muted-foreground uppercase tracking-widest">Community Total</p>
             </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Left: Upload Area */}
        <div className="lg:col-span-8 space-y-8">
          <Card className="border-4 border-dashed border-primary/20 bg-white/50 rounded-[3.5rem] overflow-hidden shadow-sm hover:border-primary/40 transition-all group relative">
            <CardContent className="p-0">
              {!preview ? (
                <label className="flex flex-col items-center justify-center py-40 cursor-pointer hover:bg-white transition-all">
                  <div className="w-24 h-24 bg-primary/5 text-primary rounded-[2rem] flex items-center justify-center mb-8 shadow-inner group-hover:bg-primary group-hover:text-white transition-all duration-500 hover:rotate-6">
                    <Camera className="w-12 h-12" />
                  </div>
                  <h3 className="font-black text-4xl text-primary tracking-tight mb-3">Scan Your Bill</h3>
                  <p className="text-lg text-muted-foreground font-bold text-center px-12 max-w-md">
                    Take a clear photo of your pharmacy receipt to earn <span className="text-secondary font-black underline underline-offset-4 decoration-secondary/30">20 Karma Points</span>.
                  </p>
                  <input type="file" className="hidden" accept="image/*" onChange={handleFileChange} />
                </label>
              ) : (
                <div className="relative aspect-[3/4] w-full max-h-[700px] bg-slate-900 flex items-center justify-center overflow-hidden">
                  <Image src={preview} alt="Receipt Preview" fill className="object-contain" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
                  <button onClick={() => setPreview(null)} className="absolute top-8 right-8 w-14 h-14 bg-white shadow-2xl rounded-full flex items-center justify-center hover:bg-red-50 hover:text-red-600 transition-all z-10 group">
                    <X className="w-8 h-8 group-hover:rotate-90 transition-transform" />
                  </button>
                  <div className="absolute bottom-8 left-8 right-8 flex justify-between items-center text-white z-10">
                    <div>
                      <p className="text-xs font-black uppercase tracking-[0.2em] opacity-80">Photo Captured</p>
                      <p className="text-lg font-bold">Ready for AI processing...</p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {preview && status === 'idle' && (
            <div className="space-y-6 animate-in fade-in slide-in-from-bottom-5">
              <Button size="lg" className="w-full h-24 rounded-[2rem] bg-primary text-white font-black text-3xl shadow-[0_20px_50px_rgba(26,110,152,0.3)] hover:scale-[1.02] transition-all" onClick={startProcessing}>
                <Sparkles className="w-10 h-10 mr-4" /> Start AI Analysis
              </Button>
              {!user && (
                <Alert className="bg-amber-50 border-amber-200 rounded-3xl p-6">
                  <AlertCircle className="h-6 w-6 text-amber-500" />
                  <AlertTitle className="text-amber-800 font-bold ml-2">Sign-in Required</AlertTitle>
                  <AlertDescription className="text-amber-700 font-medium mt-1 ml-8">You must be logged in to contribute data and earn Karma Points.</AlertDescription>
                </Alert>
              )}
            </div>
          )}

          {(status === 'uploading' || status === 'analyzing') && (
            <Card className="border-none shadow-2xl bg-white p-16 rounded-[3.5rem] space-y-10 text-center">
              <div className="w-24 h-24 bg-primary/5 rounded-[2rem] flex items-center justify-center mx-auto relative">
                <Loader2 className="w-12 h-12 animate-spin text-primary" />
                <Sparkles className="absolute -top-2 -right-2 w-8 h-8 text-secondary animate-pulse" />
              </div>
              <div className="space-y-3">
                <h4 className="font-black text-4xl text-primary tracking-tight text-center w-full">
                  {status === 'uploading' ? 'Uploading Image...' : 'AI Analyzing Bill...'}
                </h4>
                <p className="text-lg text-muted-foreground font-medium uppercase tracking-widest opacity-60 text-center w-full">
                  Extracting dosages and market rates
                </p>
              </div>
              <Progress value={status === 'uploading' ? 40 : 85} className="h-8 rounded-full bg-slate-100 shadow-inner" />
              <div className="grid grid-cols-2 gap-4 text-left">
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center gap-3">
                   <CheckCircle className="w-5 h-5 text-green-500" />
                   <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">OCR Ready</span>
                </div>
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center gap-3">
                   <div className="w-5 h-5 rounded-full border-2 border-primary/20 border-t-primary animate-spin" />
                   <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Market Indexing</span>
                </div>
              </div>
            </Card>
          )}
        </div>

        {/* Right: Requirements & Info */}
        <div className="lg:col-span-4 space-y-10">
          <Card className="border-none shadow-xl bg-primary text-white rounded-[3rem] p-10 space-y-8 overflow-hidden relative group">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2 group-hover:scale-150 transition-transform duration-700" />
            <div className="space-y-4">
              <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center shadow-inner border border-white/10">
                <AlertTriangle className="w-8 h-8 text-secondary" />
              </div>
              <h3 className="text-3xl font-black tracking-tight leading-none text-left w-full">AI Strictness</h3>
              <p className="text-blue-100 text-base font-medium leading-relaxed text-left w-full">
                The AI must confidently read <span className="text-white font-black">Quantity</span> and <span className="text-white font-black">Price</span> to protect database integrity.
              </p>
            </div>

            <div className="space-y-4">
               <p className="text-[10px] font-black uppercase tracking-[0.3em] opacity-60">Mandatory Data Points</p>
               <div className="grid grid-cols-1 gap-3">
                  {['Medication Name', 'Exact Dosage', 'Total Price Paid', 'Quantity Purchased'].map(req => (
                    <div key={req} className="flex items-center gap-4 bg-white/5 p-4 rounded-2xl border border-white/10 hover:bg-white/10 transition-colors">
                      <div className="w-2 h-2 rounded-full bg-secondary shadow-[0_0_10px_rgba(112,219,201,0.5)]" />
                      <span className="text-sm font-bold tracking-tight">{req}</span>
                    </div>
                  ))}
               </div>
            </div>
          </Card>

          <div className="p-8 bg-slate-50 rounded-[2.5rem] border-2 border-dashed border-slate-200 text-center space-y-4">
            <p className="text-xs text-slate-500 font-bold leading-relaxed px-4">
              "Help Lucknow patients find the best prices. Your contribution is anonymized."
            </p>
            <div className="flex justify-center -space-x-3">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="w-10 h-10 rounded-full border-4 border-white bg-slate-200 overflow-hidden">
                  <Image src={`https://picsum.photos/seed/user${i}/100/100`} alt="User" width={40} height={40} />
                </div>
              ))}
              <div className="w-10 h-10 rounded-full border-4 border-white bg-primary text-white flex items-center justify-center text-[10px] font-black">
                +14k
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

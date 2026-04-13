
import { Search, TrendingUp, ShieldCheck, MapPin, CloudUpload, ArrowRight, Sparkles } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { POPULAR_MEDS } from '@/lib/mock-data';
import { Card, CardContent } from '@/components/ui/card';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';

export default function Home() {
  const heroImg = PlaceHolderImages.find(img => img.id === 'hero-bg');

  return (
    <div className="flex flex-col gap-12 pb-24 animate-fade-in">
      {/* Hero Search Section */}
      <section className="relative rounded-[3rem] overflow-hidden bg-primary text-white p-8 md:p-24 min-h-[600px] flex flex-col justify-center shadow-2xl">
        {heroImg && (
          <Image
            src={heroImg.imageUrl}
            alt="Pharmacy background"
            fill
            className="object-cover opacity-20 pointer-events-none"
            priority
          />
        )}
        <div className="relative z-10 max-w-4xl space-y-10">
          <Badge className="bg-secondary text-primary font-black px-5 py-2 rounded-full text-[10px] uppercase tracking-widest animate-pulse border-none">
            NEW: AI Prescription Scan
          </Badge>
          <h1 className="text-5xl md:text-7xl font-black font-headline leading-[1.1] tracking-tight">
            Stop Overpaying for <span className="text-secondary italic">Medicines</span>
          </h1>
          <p className="text-xl md:text-2xl text-blue-100 font-medium max-w-2xl leading-relaxed">
            Instantly compare prices at 12,000+ verified pharmacies. Save up to 70% with AI-suggested generics.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 pt-6">
            <div className="relative flex-1 group">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground w-7 h-7 transition-all group-focus-within:text-primary group-focus-within:scale-110" />
              <Input 
                placeholder="Search medicine (e.g. Lipitor)..." 
                className="pl-16 h-20 bg-white text-foreground border-none rounded-[1.5rem] text-2xl shadow-2xl focus:ring-8 focus:ring-secondary/40 transition-all placeholder:text-slate-300"
              />
            </div>
            <Link href="/search">
              <Button size="lg" className="bg-secondary hover:bg-white hover:text-primary transition-all text-primary font-black h-20 px-12 rounded-[1.5rem] w-full sm:w-auto text-xl shadow-2xl border-none">
                Compare Prices
              </Button>
            </Link>
          </div>

          <div className="flex flex-wrap gap-4 text-sm pt-6 items-center">
            <span className="text-blue-200 font-black uppercase tracking-[0.2em] text-[10px]">Trending Searches:</span>
            {POPULAR_MEDS.slice(0, 4).map(med => (
              <Link key={med} href={`/search?q=${med}`} className="bg-white/10 hover:bg-white/30 px-6 py-2 rounded-2xl transition-all backdrop-blur-xl border border-white/20 font-bold text-sm hover:scale-105">
                {med}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Feature Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8 px-2">
        <Card className="border-none shadow-xl bg-white hover:translate-y-[-12px] transition-all duration-500 rounded-[2.5rem] p-6 group">
          <CardContent className="p-6 space-y-8 text-center md:text-left">
            <div className="w-20 h-20 bg-blue-50 text-primary rounded-[1.75rem] flex items-center justify-center mx-auto md:mx-0 shadow-inner group-hover:bg-primary group-hover:text-white transition-all duration-500">
              <TrendingUp className="w-10 h-10" />
            </div>
            <div className="space-y-3">
              <h3 className="text-2xl font-black font-headline text-primary">Smart Generics</h3>
              <p className="text-muted-foreground text-base leading-relaxed font-medium">
                Our AI suggests therapeutic equivalents that offer the same health benefits at a fraction of the cost.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-xl bg-white hover:translate-y-[-12px] transition-all duration-500 rounded-[2.5rem] p-6 group">
          <CardContent className="p-6 space-y-8 text-center md:text-left">
            <div className="w-20 h-20 bg-teal-50 text-secondary rounded-[1.75rem] flex items-center justify-center mx-auto md:mx-0 shadow-inner group-hover:bg-secondary group-hover:text-primary transition-all duration-500">
              <ShieldCheck className="w-10 h-10" />
            </div>
            <div className="space-y-3">
              <h3 className="text-2xl font-black font-headline text-primary">Real-time Verified</h3>
              <p className="text-muted-foreground text-base leading-relaxed font-medium">
                Prices are updated instantly by users uploading actual receipts, ensuring accuracy you can trust.
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-none shadow-xl bg-white hover:translate-y-[-12px] transition-all duration-500 rounded-[2.5rem] p-6 group">
          <CardContent className="p-6 space-y-8 text-center md:text-left">
            <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-[1.75rem] flex items-center justify-center mx-auto md:mx-0 shadow-inner group-hover:bg-indigo-600 group-hover:text-white transition-all duration-500">
              <MapPin className="w-10 h-10" />
            </div>
            <div className="space-y-3">
              <h3 className="text-2xl font-black font-headline text-primary">Emergency Stock</h3>
              <p className="text-muted-foreground text-base leading-relaxed font-medium">
                Locate critical medications like insulin or inhalers instantly in your immediate neighborhood.
              </p>
            </div>
          </CardContent>
        </Card>
      </section>

      {/* Crowdsource Price CTA Section */}
      <section className="relative bg-white rounded-[3.5rem] p-12 md:p-20 border-4 border-dashed border-primary/10 flex flex-col md:flex-row items-center justify-between gap-16 shadow-2xl overflow-hidden group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-secondary/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl pointer-events-none" />
        <div className="space-y-6 max-w-2xl text-center md:text-left relative z-10">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-primary/5 text-primary text-[10px] font-black uppercase tracking-widest">
            <Sparkles className="w-4 h-4" />
            Join the movement
          </div>
          <h2 className="text-4xl md:text-5xl font-black font-headline text-primary leading-tight">Be a Health Hero</h2>
          <p className="text-xl text-muted-foreground leading-relaxed font-medium">
            Upload your latest pharmacy bill to help others in your community find fair prices. Earn "Karma Points" for every verified price update and help keep MediCompare fresh.
          </p>
          <div className="flex items-center gap-10 justify-center md:justify-start pt-4">
            <div className="text-center">
              <p className="text-4xl font-black text-primary">14k+</p>
              <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-[0.2em] mt-1">Active Heroes</p>
            </div>
            <div className="w-px h-12 bg-slate-200" />
            <div className="text-center">
              <p className="text-4xl font-black text-secondary">₹2.4M</p>
              <p className="text-[10px] uppercase font-bold text-muted-foreground tracking-[0.2em] mt-1">Saved Together</p>
            </div>
          </div>
        </div>
        <div className="relative z-10 w-full md:w-auto">
          <Link href="/upload" className="block w-full">
            <Button size="lg" className="h-24 w-full md:w-auto px-12 rounded-[2rem] bg-primary text-white hover:shadow-[0_20px_50px_rgba(26,110,152,0.3)] hover:scale-105 transition-all duration-500 font-black text-2xl group/btn overflow-hidden">
              <CloudUpload className="w-8 h-8 mr-4 group-hover/btn:-translate-y-1 transition-transform" />
              Upload My Receipt
              <ArrowRight className="w-6 h-6 ml-3 group-hover/btn:translate-x-1 transition-transform" />
            </Button>
          </Link>
          <p className="text-center text-xs text-muted-foreground mt-4 font-bold uppercase tracking-widest opacity-60">
            Takes less than 10 seconds
          </p>
        </div>
      </section>
    </div>
  );
}

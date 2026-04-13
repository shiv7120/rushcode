
"use client";

import { useState } from 'react';
import { Bell, Sparkles, TrendingDown, ArrowRight, ExternalLink, ShieldAlert, Plus, Info, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { useUser, useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, orderBy } from 'firebase/firestore';

// Dummy data updated for Lucknow context
const DUMMY_SUGGESTIONS = [
  {
    originalName: "Lipitor",
    alternativeName: "Atorvastatin",
    alternativeType: "generic",
    suggestedPharmacy: "Wellness Forever (Chinhat)",
    price: 320,
    originalPrice: 850,
    distanceToPharmacy: 1.2,
    reasonForSuggestion: "FDA-approved generic equivalent with identical active ingredients. Save 62% monthly."
  },
  {
    originalName: "Januvia",
    alternativeName: "Sitagliptin",
    alternativeType: "generic",
    suggestedPharmacy: "Apollo Pharmacy (BBD Gate)",
    price: 1100,
    originalPrice: 2450,
    distanceToPharmacy: 0.3,
    reasonForSuggestion: "Therapeutically equivalent generic recently added to local stock. Highest savings alert."
  },
  {
    originalName: "Nexium",
    alternativeName: "Esomeprazole",
    alternativeType: "equivalent",
    suggestedPharmacy: "MedPlus (Matiyari)",
    price: 180,
    originalPrice: 420,
    distanceToPharmacy: 2.5,
    reasonForSuggestion: "Cost-effective therapeutic alternative for acid reflux management."
  }
];

export default function AlertsPage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [loading] = useState(false);
  const [suggestions] = useState<any[]>(DUMMY_SUGGESTIONS);

  // Fetch real-time price alerts for the user from Firestore
  const alertsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(collection(firestore, 'users', user.uid, 'price_alerts'), orderBy('createdAt', 'desc'));
  }, [firestore, user]);
  const { data: alerts, isLoading: alertsLoading } = useCollection(alertsQuery);

  return (
    <div className="max-w-6xl mx-auto space-y-10 animate-fade-in py-10 pb-24">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest">
            <Bell className="w-3 h-3" />
            AI Price Monitoring
          </div>
          <h1 className="text-4xl md:text-5xl font-black font-headline text-primary tracking-tight">Smart Savings</h1>
          <p className="text-lg text-muted-foreground font-medium max-w-lg">
            We track recurring medications near BBD College and alert you to price drops or generic alternatives.
          </p>
        </div>
        <Button className="rounded-2xl gap-3 shadow-xl h-16 px-8 bg-primary text-white font-bold text-lg hover:scale-105 transition-transform">
          <Plus className="w-6 h-6" />
          Add Medication Watch
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-10">
          {/* AI Suggestions Section */}
          <section className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-secondary/20 text-primary rounded-xl flex items-center justify-center shadow-inner">
                <Sparkles className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-black font-headline text-primary">AI Savings Recommendations</h2>
            </div>

            {loading || alertsLoading ? (
              <div className="space-y-6">
                {[1, 2].map(i => (
                  <div key={i} className="h-48 bg-white border border-slate-100 rounded-[2.5rem] animate-pulse shadow-sm" />
                ))}
              </div>
            ) : suggestions.length === 0 ? (
              <Card className="border-4 border-dashed border-primary/5 py-20 text-center bg-white/50 rounded-[3rem] shadow-sm">
                <CardContent className="space-y-4">
                  <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-2">
                    <Bell className="w-10 h-10 text-slate-300" />
                  </div>
                  <h3 className="text-xl font-bold text-slate-400">No active alerts right now</h3>
                  <p className="text-muted-foreground max-w-xs mx-auto">Monitoring pharmacies near Faizabad Road. We'll ping you as soon as prices shift!</p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-6">
                {suggestions.map((alt, i) => (
                  <Card key={i} className="border-none shadow-xl rounded-[2.5rem] overflow-hidden bg-white group hover:shadow-2xl transition-all duration-300">
                    <CardContent className="p-0">
                      <div className="bg-secondary/10 px-8 py-3 flex items-center justify-between border-b border-secondary/20">
                        <Badge className="bg-secondary text-primary font-black px-4 py-1.5 rounded-full text-[10px] uppercase tracking-widest border-none">
                          Potential Monthly Saving: ₹{(alt.originalPrice - alt.price).toFixed(0)}
                        </Badge>
                        <span className="text-[10px] font-black text-primary uppercase tracking-widest flex items-center gap-1">
                          <CheckCircle className="w-3 h-3" />
                          Verified Equivalent
                        </span>
                      </div>
                      <div className="p-8 flex flex-col md:flex-row gap-10">
                        <div className="flex-1 space-y-6">
                          <div>
                            <p className="text-[10px] text-muted-foreground font-black uppercase tracking-[0.2em] mb-2">Recommended Switch</p>
                            <div className="flex items-center gap-4 flex-wrap">
                              <h3 className="text-2xl font-black text-slate-400 line-through decoration-slate-300">{alt.originalName}</h3>
                              <ArrowRight className="w-6 h-6 text-primary animate-pulse" />
                              <h3 className="text-3xl font-black text-primary">{alt.alternativeName}</h3>
                            </div>
                          </div>
                          
                          <div className="bg-slate-50/80 p-5 rounded-[1.5rem] border border-slate-100 flex gap-4 items-start shadow-inner">
                            <div className="w-8 h-8 bg-white rounded-lg flex items-center justify-center shrink-0 shadow-sm">
                              <Info className="w-5 h-5 text-primary" />
                            </div>
                            <p className="text-sm text-slate-600 leading-relaxed italic font-medium">
                              "{alt.reasonForSuggestion}"
                            </p>
                          </div>
                        </div>

                        <div className="md:border-l md:pl-10 space-y-6 min-w-[240px]">
                          <div className="space-y-1">
                            <p className="text-[10px] text-muted-foreground font-black uppercase tracking-widest">Available At</p>
                            <p className="font-black text-lg text-primary">{alt.suggestedPharmacy}</p>
                            <p className="text-xs text-muted-foreground font-bold">{alt.distanceToPharmacy} km from BBD • Open Now</p>
                          </div>
                          <div className="flex items-baseline gap-3">
                            <span className="text-4xl font-black text-primary tracking-tighter">₹{alt.price}</span>
                            <span className="text-sm text-muted-foreground line-through font-bold">₹{alt.originalPrice}</span>
                          </div>
                          <Button size="lg" className="w-full rounded-2xl h-14 font-black text-lg shadow-lg hover:shadow-primary/20 transition-all">
                            Get Directions
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </section>

          {/* Neighborhood Trends Section */}
          <section className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-50 text-green-600 rounded-xl flex items-center justify-center shadow-inner">
                <TrendingDown className="w-6 h-6" />
              </div>
              <h2 className="text-2xl font-black font-headline text-primary">Local Price Drops</h2>
            </div>
            <div className="grid gap-4">
              <Card className="border-none shadow-md rounded-[2.5rem] bg-white hover:translate-y-[-4px] transition-all duration-300">
                <CardContent className="p-8 flex items-center gap-6">
                  <div className="w-16 h-16 bg-green-50 text-green-600 rounded-[1.25rem] flex items-center justify-center shrink-0 shadow-inner">
                    <TrendingDown className="w-8 h-8" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <h4 className="font-black text-xl text-slate-800">Amlodipine 5mg</h4>
                    <p className="text-sm text-muted-foreground font-medium">Price dropped 12% at <span className="text-primary font-bold underline underline-offset-4 decoration-primary/20">Wellness Forever (Chinhat)</span></p>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-2xl font-black text-green-600 tracking-tight">₹145.00</p>
                    <p className="text-xs text-muted-foreground line-through font-bold opacity-50">₹165.00</p>
                  </div>
                </CardContent>
              </Card>
              <Card className="border-none shadow-md rounded-[2.5rem] bg-white hover:translate-y-[-4px] transition-all duration-300">
                <CardContent className="p-8 flex items-center gap-6">
                  <div className="w-16 h-16 bg-blue-50 text-primary rounded-[1.25rem] flex items-center justify-center shrink-0 shadow-inner">
                    <TrendingDown className="w-8 h-8" />
                  </div>
                  <div className="flex-1 space-y-1">
                    <h4 className="font-black text-xl text-slate-800">Metformin 500mg</h4>
                    <p className="text-sm text-muted-foreground font-medium">Flash sale: Lowest price in 3 months at <span className="text-primary font-bold underline underline-offset-4 decoration-primary/20">Apollo Pharmacy (BBD)</span></p>
                  </div>
                  <div className="text-right space-y-1">
                    <p className="text-2xl font-black text-primary tracking-tight">₹88.00</p>
                    <p className="text-xs text-muted-foreground line-through font-bold opacity-50">₹115.00</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>
        </div>

        {/* Sidebar Section */}
        <div className="space-y-10">
          <Card className="border-none shadow-2xl bg-primary text-white rounded-[3rem] overflow-hidden group">
            <CardHeader className="pb-4 pt-10 px-10 relative">
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-2xl group-hover:scale-150 transition-transform duration-700" />
              <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center mb-6 shadow-inner border border-white/10">
                <ShieldAlert className="w-8 h-8" />
              </div>
              <CardTitle className="text-3xl font-black tracking-tight">Price Watch</CardTitle>
              <CardDescription className="text-blue-100 text-lg font-medium leading-relaxed">
                Actively scanning pharmacies across Faizabad Road for you.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-8 px-10 pb-10">
              <div className="bg-white/10 p-5 rounded-2xl text-sm border border-white/10 font-bold backdrop-blur-sm">
                You have <span className="text-secondary text-lg px-1">2 active</span> watches.
              </div>
              <Button variant="secondary" className="w-full rounded-2xl h-14 bg-white text-primary hover:bg-secondary hover:text-primary transition-all font-black text-lg shadow-xl">
                Manage Watchlist
              </Button>
            </CardContent>
          </Card>

          <Card className="border-none shadow-sm rounded-[3rem] bg-white p-4 border border-slate-50">
            <CardHeader className="pb-4 pt-6 px-6">
              <CardTitle className="text-[10px] font-black uppercase tracking-[0.3em] text-muted-foreground mb-2">Savings IQ</CardTitle>
              <div className="h-1 bg-slate-100 rounded-full w-12" />
            </CardHeader>
            <CardContent className="space-y-8 px-6 pb-6">
              <p className="text-lg text-slate-600 leading-relaxed font-medium">
                Switching to Generic Metformin saves local Lucknow patients an average of <span className="text-primary font-black">₹3,400 per year</span>.
              </p>
              <div className="h-px bg-slate-100" />
              <Button variant="ghost" className="w-full justify-between hover:bg-slate-50 rounded-2xl px-4 h-12 group/btn">
                <span className="text-sm font-black text-primary">Read Generic Guide</span>
                <ExternalLink className="w-5 h-5 text-primary group-hover/btn:translate-x-1 group-hover/btn:-translate-y-1 transition-transform" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

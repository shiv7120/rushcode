"use client";

import { useState, useMemo } from 'react';
import { Search, MapPin, Filter, Star, CheckCircle2, Navigation, Info, Pill, ArrowRight, TrendingUp } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, query, limit, orderBy } from 'firebase/firestore';
import { cn } from '@/lib/utils';
import { MOCK_PHARMACIES, MOCK_MEDICINE_INFO } from '@/lib/mock-data';

export default function SearchPage() {
  const [searchQuery, setSearchQuery] = useState('Paracetamol');
  const [sortBy, setSortBy] = useState<'price' | 'distance'>('price');
  const firestore = useFirestore();

  // 1. Fetch real-time crowdsourced prices from Firestore
  const pricesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(
      collection(firestore, 'medicine_prices'), 
      orderBy('createdAt', 'desc'),
      limit(20)
    );
  }, [firestore]);
  const { data: dbPrices, isLoading: pricesLoading } = useCollection(pricesQuery);

  // 2. Fetch pharmacies
  const pharmaciesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, 'pharmacies'), limit(10));
  }, [firestore]);
  const { data: dbPharmacies } = useCollection(pharmaciesQuery);

  // 3. Merge dummy data with Crowdsourced Firestore data
  const mergedResults = useMemo(() => {
    // Start with mock pharmacies as baseline
    let list = [...MOCK_PHARMACIES];
    
    // Add real pharmacies from DB if any
    if (dbPharmacies && dbPharmacies.length > 0) {
      list = [...dbPharmacies, ...list.filter(p => !dbPharmacies.find(dbP => dbP.name === p.name))];
    }

    // Integrate Crowdsourced prices into matching pharmacies/medicines
    if (dbPrices && dbPrices.length > 0 && searchQuery) {
      const q = searchQuery.toLowerCase();
      dbPrices.forEach(priceEntry => {
        if (priceEntry.medicationName?.toLowerCase().includes(q)) {
          const pharmacy = list.find(p => p.id === priceEntry.pharmacyId) || list[0];
          if (pharmacy) {
            pharmacy.price = priceEntry.price;
            pharmacy.isVerified = true;
          }
        }
      });
    }

    return list.sort((a, b) => {
      if (sortBy === 'price') return (a.price || 0) - (b.price || 0);
      return (a.distance || 0) - (b.distance || 0);
    });
  }, [dbPharmacies, dbPrices, searchQuery, sortBy]);

  const medicineInfo = useMemo(() => {
    const key = Object.keys(MOCK_MEDICINE_INFO).find(k => 
      searchQuery.toLowerCase().includes(k.toLowerCase())
    );
    return key ? MOCK_MEDICINE_INFO[key] : MOCK_MEDICINE_INFO['Paracetamol'];
  }, [searchQuery]);

  return (
    <div className="flex flex-col gap-10 animate-fade-in pb-32 max-w-5xl mx-auto py-10">
      {/* Search Header */}
      <div className="space-y-6">
        <div className="flex flex-col gap-2">
          <Badge className="w-fit bg-primary/10 text-primary border-none font-black text-[10px] uppercase tracking-widest px-4 py-1.5 rounded-full">
            Real-Time Price Index
          </Badge>
          <h1 className="text-4xl md:text-5xl font-black font-headline tracking-tight text-primary">Medicine Search</h1>
          <p className="text-lg text-muted-foreground font-medium max-w-2xl">
            Compare crowdsourced prices at verified pharmacies across <span className="text-primary font-bold">Lucknow</span>, centered near BBD College.
          </p>
        </div>

        <div className="flex gap-4">
          <div className="relative flex-1 group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground w-6 h-6 transition-all group-focus-within:text-primary group-focus-within:scale-110" />
            <Input 
              placeholder="Search medicine (e.g. Amoxicillin)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-14 h-16 rounded-[1.5rem] bg-white shadow-xl border-none focus:ring-8 focus:ring-primary/10 text-xl font-bold placeholder:text-slate-300"
            />
          </div>
          <Button variant="outline" className="h-16 w-16 rounded-[1.5rem] bg-white border-none shadow-xl hover:bg-slate-50 transition-all shrink-0">
            <Filter className="w-7 h-7 text-primary" />
          </Button>
        </div>
      </div>

      {/* Medicine Info Card */}
      <Card className="border-none shadow-2xl rounded-[3rem] bg-white overflow-hidden group">
        <div className="bg-primary px-10 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex items-center gap-6">
            <div className="w-16 h-16 bg-white/10 backdrop-blur-xl text-white rounded-[1.5rem] flex items-center justify-center shadow-inner border border-white/20">
              <Pill className="w-10 h-10" />
            </div>
            <div className="space-y-1">
              <h2 className="text-3xl font-black font-headline text-white tracking-tight">{medicineInfo.name} {medicineInfo.dosage}</h2>
              <Badge className="bg-secondary text-primary font-black px-4 py-1 rounded-full text-[10px] uppercase tracking-widest border-none">
                {medicineInfo.category}
              </Badge>
            </div>
          </div>
          <div className="text-right text-white">
            <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60 mb-1">Market Avg Price</p>
            <p className="text-4xl font-black tracking-tighter">₹{medicineInfo.avgPrice.toFixed(0)}</p>
          </div>
        </div>
        <CardContent className="p-10 space-y-10">
          <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 flex gap-5 items-start">
            <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center shrink-0 shadow-sm border border-slate-100">
              <Info className="w-6 h-6 text-primary" />
            </div>
            <p className="text-lg text-slate-600 leading-relaxed font-medium italic">
              "{medicineInfo.description}"
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="p-8 bg-secondary/10 rounded-[2.5rem] border border-secondary/20 space-y-3 group/generic hover:bg-secondary/20 transition-all cursor-default">
              <p className="text-[10px] font-black text-primary uppercase tracking-widest">AI Suggested Generic</p>
              <div className="flex items-center justify-between">
                <p className="font-black text-primary text-2xl tracking-tight">
                  {medicineInfo.genericEquivalent}
                </p>
                <div className="flex items-center gap-2 text-primary font-black text-xs bg-white px-4 py-1.5 rounded-full shadow-sm group-hover/generic:scale-105 transition-transform">
                  <TrendingUp className="w-4 h-4" />
                  Save 40%
                </div>
              </div>
            </div>
            <div className="p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 space-y-3">
              <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">Active Search Radius</p>
              <div className="flex items-center justify-between">
                <p className="font-black text-slate-800 text-2xl tracking-tight">5 km Around BBD</p>
                <MapPin className="w-6 h-6 text-primary opacity-30" />
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="list" className="w-full space-y-10">
        {/* Results Header */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
          <TabsList className="bg-white p-1.5 rounded-[1.5rem] border shadow-xl h-16 w-full sm:w-auto">
            <TabsTrigger value="list" className="rounded-xl px-12 h-full data-[state=active]:bg-primary data-[state=active]:text-white transition-all font-black text-sm">List View</TabsTrigger>
            <TabsTrigger value="map" className="rounded-xl px-12 h-full data-[state=active]:bg-primary data-[state=active]:text-white transition-all font-black text-sm">Map View</TabsTrigger>
          </TabsList>
          
          <div className="flex gap-4 w-full sm:w-auto">
            <Button 
              variant="ghost" 
              onClick={() => setSortBy('price')}
              className={cn(
                "flex-1 sm:flex-none text-[10px] font-black uppercase tracking-widest rounded-xl px-8 h-14 transition-all border-2",
                sortBy === 'price' ? "bg-white text-primary border-primary shadow-lg" : "text-muted-foreground border-transparent"
              )}
            >
              Lowest Price
            </Button>
            <Button 
              variant="ghost" 
              onClick={() => setSortBy('distance')}
              className={cn(
                "flex-1 sm:flex-none text-[10px] font-black uppercase tracking-widest rounded-xl px-8 h-14 transition-all border-2",
                sortBy === 'distance' ? "bg-white text-primary border-primary shadow-lg" : "text-muted-foreground border-transparent"
              )}
            >
              Nearest First
            </Button>
          </div>
        </div>

        <TabsContent value="list" className="space-y-8 outline-none mt-0">
          {pricesLoading ? (
            <div className="space-y-8">
              {[1, 2, 3].map(i => <div key={i} className="h-56 w-full bg-white animate-pulse rounded-[3rem] shadow-sm" />)}
            </div>
          ) : (
            mergedResults.map((pharmacy) => (
              <Card key={pharmacy.id} className="border-none shadow-xl hover:shadow-2xl transition-all duration-500 rounded-[3rem] overflow-hidden bg-white group">
                <CardContent className="p-0">
                  <div className="bg-slate-50/50 px-10 py-3 border-b flex items-center justify-between">
                    <div className="flex items-center gap-6">
                      <div className="flex items-center gap-2 text-amber-500 font-black text-sm">
                        <Star className="w-4 h-4 fill-current" />
                        {pharmacy.rating}
                      </div>
                      <div className="flex items-center gap-3">
                        <div className={cn(
                          "w-2.5 h-2.5 rounded-full",
                          pharmacy.availability === 'High' ? "bg-green-500 animate-pulse" : "bg-amber-500"
                        )} />
                        <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                          {pharmacy.availability} Stock Verified
                        </span>
                      </div>
                    </div>
                    {pharmacy.isVerified && (
                      <Badge className="bg-blue-50 text-blue-600 border-none hover:bg-blue-50 gap-2 rounded-full px-4 py-1.5 font-black text-[10px] uppercase tracking-widest">
                        <CheckCircle2 className="w-4 h-4" />
                        Crowdsourced Verified
                      </Badge>
                    )}
                  </div>
                  <div className="p-10 flex flex-col md:flex-row gap-10 items-start md:items-center">
                    <div className="flex-1 space-y-4">
                      <h3 className="font-black text-3xl text-slate-800 tracking-tight group-hover:text-primary transition-colors">{pharmacy.name}</h3>
                      <div className="flex items-center text-base text-muted-foreground gap-3 font-bold">
                        <MapPin className="w-5 h-5 text-primary shrink-0" />
                        <span className="truncate">{pharmacy.address}</span> 
                      </div>
                      <div className="inline-flex items-center px-4 py-1.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-black uppercase tracking-widest">
                        {pharmacy.distance} km from your location
                      </div>
                    </div>
                    
                    <div className="flex flex-row md:flex-col items-end gap-10 w-full md:w-auto md:border-l md:pl-10">
                      <div className="text-right">
                        <p className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-1 opacity-60">Verified Price</p>
                        <div className="text-5xl font-black text-primary tracking-tighter">
                          ₹{pharmacy.price.toFixed(0)}
                        </div>
                      </div>
                      <Button size="lg" className="bg-primary text-white hover:bg-primary/90 rounded-[1.5rem] h-16 px-12 font-black text-xl shadow-xl hover:shadow-primary/20 flex-1 md:w-full gap-4 transition-all active:scale-95 group/btn">
                        Get Directions
                        <Navigation className="w-6 h-6 group-hover/btn:rotate-12 transition-transform" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="map" className="h-[750px] rounded-[4rem] overflow-hidden border-8 border-white shadow-2xl relative bg-slate-100 map-container outline-none mt-0">
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            {mergedResults.map((p, idx) => (
              <div 
                key={p.id}
                className="absolute bg-white text-primary text-base font-black px-6 py-3 rounded-2xl shadow-2xl border-2 border-primary/10 cursor-pointer hover:scale-110 hover:bg-primary hover:text-white transition-all pointer-events-auto group"
                style={{
                  top: `${25 + (idx * 10)}%`,
                  left: `${20 + (idx * 15)}%`
                }}
              >
                <div className="absolute -top-12 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] px-3 py-1.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap shadow-xl">
                  {p.name}
                </div>
                ₹{p.price.toFixed(0)}
              </div>
            ))}
          </div>
          <div className="absolute bottom-12 left-12 right-12 glass-morphism p-10 rounded-[3rem] flex items-center gap-10 animate-in slide-in-from-bottom-10 shadow-2xl border-white/40">
            <div className="w-24 h-24 bg-primary text-white rounded-[2rem] flex items-center justify-center shadow-2xl shrink-0">
              <MapPin className="w-12 h-12" />
            </div>
            <div className="space-y-2">
              <p className="text-3xl font-black font-headline text-slate-800">Lucknow Live Map</p>
              <p className="text-lg text-muted-foreground font-medium leading-relaxed">
                Showing <span className="text-primary font-black">{mergedResults.length} verified pharmacies</span> near Chinhat & Faizabad Road.
              </p>
            </div>
            <Button size="lg" className="ml-auto rounded-2xl font-black px-12 h-20 shadow-xl bg-white text-primary hover:bg-primary hover:text-white transition-all text-xl">
              Switch to List View
            </Button>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

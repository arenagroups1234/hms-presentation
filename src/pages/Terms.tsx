import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { FileText, ShieldCheck, Scale, Globe } from 'lucide-react';

const Terms = () => {
  return (
    <div className="p-3 space-y-3 animate-fade-in">
      {/* Header */}
      <div className="mb-3 p-4 bg-white dark:bg-card rounded-2xl shadow-sm border border-slate-100 dark:border-border/40">
        <h1 className="text-xl sm:text-2xl font-black tracking-tight text-foreground">Terms and Conditions</h1>
        <p className="text-xs text-muted-foreground mt-0.5">Legal framework and service level agreements for HMS Cloud.</p>
      </div>

      <div className="grid lg:grid-cols-4 gap-3">
        <div className="lg:col-span-1 space-y-4">
          {[
            { title: 'User Agreement', icon: FileText, active: true },
            { title: 'Privacy Policy', icon: ShieldCheck, active: false },
            { title: 'SLA Guarantee', icon: Scale, active: false },
            { title: 'Cookie Policy', icon: Globe, active: false },
          ].map((item, i) => (
            <Card key={i} className={`shadow-md border-white/10 cursor-pointer hover:bg-muted transition-all ${item.active ? 'bg-primary/5 border-primary/20' : ''}`}>
              <CardContent className="p-4 flex items-center gap-3">
                <item.icon className={item.active ? 'text-primary' : 'text-muted-foreground'} size={20} />
                <span className={`text-sm font-bold ${item.active ? 'text-primary' : 'text-foreground'}`}>{item.title}</span>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="lg:col-span-3 shadow-2xl border-white/10">
          <CardHeader className="bg-muted/30 border-b border-white/5">
            <CardTitle className="text-xl font-black">HMS Cloud Service Agreement</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[460px] p-5">
              <div className="prose prose-invert max-w-none space-y-8">
                <section className="space-y-4">
                  <h3 className="text-xl font-black text-foreground">1. Acceptance of Terms</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    By accessing and using HMS Cloud (the "Service"), you agree to be bound by these terms and conditions. If you do not agree to these terms, please do not use the Service. NP Digital Solution reserves the right to modify these terms at any time.
                  </p>
                </section>

                <section className="space-y-4">
                  <h3 className="text-xl font-black text-foreground">2. Description of Service</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    HMS Cloud provides an enterprise-level Hotel Management System platform including but not limited to room management, booking engines, restaurant POS, and analytics dashboards.
                  </p>
                </section>

                <section className="space-y-4">
                  <h3 className="text-xl font-black text-foreground">3. User Responsibilities</h3>
                  <ul className="list-disc pl-5 text-muted-foreground space-y-2">
                    <li>Maintain the confidentiality of your account credentials.</li>
                    <li>Ensure all data uploaded to the system is accurate and legal.</li>
                    <li>Prevent unauthorized access to your organization's dashboard.</li>
                    <li>Comply with all local hospitality and data protection laws.</li>
                  </ul>
                </section>

                <section className="space-y-4">
                  <h3 className="text-xl font-black text-foreground">4. Payment and Subscriptions</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    Subscription fees are billed monthly or annually. Failure to pay will result in service suspension. Custom enterprise plans are subject to separate master service agreements.
                  </p>
                </section>

                <section className="space-y-4">
                  <h3 className="text-xl font-black text-foreground">5. Data Privacy and Security</h3>
                  <p className="text-muted-foreground leading-relaxed">
                    We employ industry-standard security measures including end-to-end encryption. Your data is stored on private cloud servers managed by NP Digital Solution. We do not sell user data to third parties.
                  </p>
                </section>

                <div className="pt-8 border-t border-white/5 text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                  Last Updated: June 12, 2026 | Document ID: HMS-LEG-2030-v3
                </div>
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Terms;

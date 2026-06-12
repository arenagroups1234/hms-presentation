import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Bell, Send, User, Clock } from 'lucide-react';
import { useToast } from "@/hooks/use-toast";

const Notifications = () => {
  const { toast } = useToast();
  
  const dummyNotifications = [
    { id: 1, title: 'System Update', message: 'The system will be undergoing maintenance on Sunday at 2 AM.', time: '2 hours ago', sender: 'System' },
    { id: 2, title: 'New Plan Launch', message: 'A new Premium Plan has been added to the system.', time: '5 hours ago', sender: 'Marketing' },
    { id: 3, title: 'Security Alert', message: 'Please ensure all hotel admins update their passwords.', time: '1 day ago', sender: 'Security' },
  ];

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    toast({
      title: "Message Sent",
      description: "Your notification has been broadcasted to all users.",
    });
  };

  return (
    <div className="p-6 space-y-6 animate-fade-in">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-foreground">Send Message</h1>
          <p className="text-muted-foreground">Broadcast notifications to hotels and staff.</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2 shadow-xl border-white/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Send className="text-primary" size={20} />
              Create New Broadcast
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSendMessage} className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-bold">Message Title</label>
                <Input placeholder="Enter notification title..." required />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold">Target Audience</label>
                <select className="w-full h-10 px-3 py-2 rounded-md border border-input bg-background text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50">
                  <option>All Users</option>
                  <option>Hotel Admins Only</option>
                  <option>Restaurant Admins Only</option>
                  <option>Support Team</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold">Message Content</label>
                <Textarea placeholder="Type your message here..." className="min-h-[150px]" required />
              </div>
              <Button type="submit" className="w-full py-6 font-black text-lg">
                Broadcast Now
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="shadow-xl border-white/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="text-primary" size={20} />
              Recent Broadcasts
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {dummyNotifications.map((notif) => (
              <div key={notif.id} className="p-4 rounded-xl bg-muted/50 border border-white/5 space-y-2 hover:bg-muted transition-colors cursor-pointer">
                <div className="flex justify-between items-start">
                  <h4 className="font-bold text-sm">{notif.title}</h4>
                  <span className="text-[10px] text-muted-foreground uppercase font-black">{notif.time}</span>
                </div>
                <p className="text-xs text-muted-foreground line-clamp-2">{notif.message}</p>
                <div className="flex items-center gap-1 text-[10px] font-bold text-primary">
                  <User size={10} />
                  {notif.sender}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Notifications;

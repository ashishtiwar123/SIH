"use client";

import { useState } from "react";
import { Dialog, DialogTrigger, DialogContent, DialogClose } from "@radix-ui/react-dialog";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Users, DollarSign, Target, Heart, Calendar, Clock, Plus, Bell, Settings, MapPin } from "lucide-react";

const NgoDashboard = () => {
  const [open, setOpen] = useState(false);

  // Mock data
  const stats = [
    { title: "Total Carbon Credits Verified", value: "12,450 tCO₂", change: "+8%", icon: DollarSign, color: "text-blue-600" },
    { title: "Active Projects", value: "15", change: "+3", icon: Target, color: "text-blue-500" },
    { title: "NGOs Participating", value: "7", change: "+1", icon: Users, color: "text-indigo-500" },
    { title: "Marine Species Protected", value: "1,234", change: "+150", icon: Heart, color: "text-cyan-600" },
  ];

  const activeProjects = [
    { name: "Coral Reef Restoration", progress: 70, target: "50,000 credits", raised: "35,000 credits", location: "Great Barrier Reef" },
    { name: "Mangrove Conservation", progress: 45, target: "30,000 credits", raised: "13,500 credits", location: "Indonesia" },
    { name: "Blue Carbon Monitoring", progress: 90, target: "25,000 credits", raised: "22,500 credits", location: "Philippines" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white p-6">
      {/* Header */}
     <div className="flex items-center justify-between mb-8 bg-[#44444E] p-4 rounded-lg">

        <div>
         <h1 className="text-3xl font-bold text-white">
  Blue Carbon Registry - NGO Dashboard
</h1>

         <p className="text-white/70 mt-1">
  Welcome! Track your NGO's projects and carbon credits.
</p>

        </div>
        <div className="flex items-center gap-4">
        <Button
  variant="outline"
  size="icon"
  className="border-white/60 hover:bg-white/10"
>
  <Bell className="h-4 w-4 text-white" />
</Button>

         <Button
  variant="outline"
  size="icon"
  className="border-white/60 hover:bg-white/10"
>
  <Settings className="h-4 w-4 text-white" />
</Button>

          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                <Plus className="h-4 w-4 mr-2" />
                Quick Actions
              </Button>
            </DialogTrigger>
            <DialogContent className="w-96 rounded-xl bg-white shadow-lg p-6">
              <div className="flex flex-col gap-4">
                <h2 className="text-lg font-semibold text-blue-700">Quick Actions</h2>
                <Button className="w-full justify-start" variant="outline">
                  <Plus className="h-4 w-4 mr-2 text-blue-600" /> Add New Project
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Users className="h-4 w-4 mr-2 text-blue-600" /> Register Volunteer
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <DollarSign className="h-4 w-4 mr-2 text-blue-600" /> Record Verified Credits
                </Button>
                <Button className="w-full justify-start" variant="outline">
                  <Calendar className="h-4 w-4 mr-2 text-blue-600" /> Schedule Event
                </Button>
                <DialogClose asChild>
                  <Button variant="secondary" className="mt-4">Close</Button>
                </DialogClose>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, i) => (
          <Card key={i} className="bg-white shadow-md border border-blue-100 hover:shadow-lg transition">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-blue-500">{stat.title}</CardTitle>
              <stat.icon className={`h-5 w-5 ${stat.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-blue-800">{stat.value}</div>
              <p className="text-xs text-blue-500">
                <span className="text-green-600">{stat.change}</span> from last month
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Active Projects */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-3 bg-white shadow-md border border-blue-100">
          <CardHeader>
            <CardTitle className="text-black-700">Active Projects</CardTitle>
            <CardDescription className="text-gray-500">Monitor ongoing blue carbon initiatives</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {activeProjects.map((project, i) => (
              <div key={i} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-blue-800">{project.name}</h4>
                    <div className="flex items-center gap-2 text-sm text-blue-500">
                      <MapPin className="h-3 w-3" />
                      {project.location}
                    </div>
                  </div>
                 <Badge variant="secondary" className="bg-[#44444E] text-white">
  {project.progress}%
</Badge>

                </div>
                <Progress value={project.progress} className="bg-blue-100 [&>div]:bg-[#44444E]" />
                <div className="flex justify-between text-sm text-blue-500">
                  <span>Raised: {project.raised}</span>
                  <span>Target: {project.target}</span>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default NgoDashboard;

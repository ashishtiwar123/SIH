import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Navigation } from "@/components/ui/navigation";
import { StatsCard } from "@/components/ui/stats-card";
import { Droplets, Sprout, Globe, Tag, ChartLine, ShieldCheck, Coins } from "lucide-react";

export default function Landing() {
  const { data: stats } = useQuery({
    queryKey: ["/api/stats/global"],
    retry: false,
  });

  const formatNumber = (num) => (num ? num.toLocaleString() : "0");

  return (
    <div className="min-h-screen bg-background text-foreground font-sans">
      <Navigation />

      {/* Hero Section */}
      <section className="relative">
        <div
          className="h-96 bg-cover bg-center relative"
          style={{
            backgroundImage: "url('https://images.unsplash.com/photo-1559827260-dc66d52bef19?ixlib=rb-4.0.3&auto=format&fit=crop&w=1920&h=1080')",
          }}
        >
          <div className="absolute inset-0 bg-black/40"></div>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-full flex items-center">
            <div className="text-white max-w-2xl">
              <h1 className="text-4xl md:text-6xl font-bold mb-6">
                Protecting Our Blue Carbon Ecosystems
              </h1>
              <p className="text-xl mb-8 text-blue-200">
                Advanced registry platform for monitoring, verifying, and certifying blue carbon projects across coastal and marine environments worldwide.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href="/ngo-login">
                  <Button size="lg" className="bg-blue-500 text-primary-foreground hover:bg-blue-600">
                    Register Project
                  </Button>
                </Link>
                <Link href="/auditor-login">
                 <Button size="lg" variant="outline" className="bg-white text-black hover:bg-blue-500 hover:text-white">
                  Auditor Access
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <StatsCard
              icon={<Droplets className="text-blue-500 text-3xl" />}
              value="2.5M"
              label="Tons CO₂ Sequestered"
            />
            <StatsCard
              icon={<Sprout className="text-green-500 text-3xl" />}
              value={formatNumber(stats?.activeProjects) || "147"}
              label="Active Projects"
            />
            <StatsCard
              icon={<Globe className="text-teal-500 text-3xl" />}
              value="89"
              label="Countries"
            />
            <StatsCard
              icon={<Tag className="text-purple-500 text-3xl" />}
              value="312"
              label="Verified Credits"
            />
          </div>
        </div>
      </section>

      {/* Features Section */}
     <section className="py-16 bg-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-primary mb-4">
              Comprehensive Blue Carbon Management
            </h2>
            <p className="text-xl text-accent max-w-3xl mx-auto">
              Advanced tools and verification processes for mangroves, seagrass beds, and salt marshes carbon sequestration projects.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="border border-primary shadow-lg bg-white hover:shadow-2xl transition-shadow duration-300">
              <CardContent className="p-8">
                <div className="w-16 h-16 bg-primary/20 rounded-xl flex items-center justify-center mb-6">
                  <ChartLine className="text-primary text-3xl" />
                </div>
                <h3 className="text-xl font-semibold text-primary mb-4">Project Monitoring</h3>
                <p className="text-accent">
                  Real-time monitoring of carbon sequestration rates, ecosystem health, and biodiversity metrics across blue carbon habitats.
                </p>
              </CardContent>
            </Card>

          <Card className="border border-secondary shadow-lg bg-white hover:shadow-2xl transition-shadow duration-300">
              <CardContent className="p-8">
                <div className="w-16 h-16 bg-secondary/20 rounded-xl flex items-center justify-center mb-6">
                  <ShieldCheck className="text-secondary text-3xl" />
                </div>
                <h3 className="text-xl font-semibold text-secondary mb-4">Expert Verification</h3>
                <p className="text-accent">
                  Rigorous third-party auditing by certified marine ecologists and carbon accounting specialists.
                </p>
              </CardContent>
            </Card>

           <Card className="border border-accent shadow-lg bg-white hover:shadow-2xl transition-shadow duration-300">
              <CardContent className="p-8">
                <div className="w-16 h-16 bg-accent/20 rounded-xl flex items-center justify-center mb-6">
                  <Coins className="text-accent text-3xl" />
                </div>
                <h3 className="text-xl font-semibold text-accent mb-4">Credit Trading</h3>
                <p className="text-accent">
                  Transparent marketplace for verified blue carbon credits with blockchain-based provenance tracking.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 ocean-gradient">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-white mb-4">Ready to Make an Impact?</h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Join the global movement to protect and restore coastal carbon ecosystems. Start your project today.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/ngo-login">
              <Button size="lg" className="bg-white text-primary hover:bg-primary/10 hover:text-primary">
                Submit Your Project
              </Button>
            </Link>
            <Button size="lg" variant="outline" className="border-2 border-white text-white hover:bg-white hover:text-black">
              Learn More
            </Button>
          </div>
        </div>
      </section>
    </div>
  );
}

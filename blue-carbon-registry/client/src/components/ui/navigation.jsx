import { Button } from "@/components/ui/button";
import { Leaf } from "lucide-react";
import { Link } from "wouter";

export function Navigation() {
  return (
    <nav className="bg-[#44444E] border-b border-gray-700 shadow-md sticky top-0 z-50"data-testid="navigation">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link href="/" className="flex items-center space-x-3" data-testid="link-home">
          <div className="w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg">
  <Leaf className="text-green-500 text-lg" />
</div>

           <span className="text-xl font-bold text-white">Blue Carbon Registry</span>

          </Link>
          
          <div className="hidden md:flex items-center space-x-4">
            <Link href="/">
             <Button
                 variant="ghost"
                  className="text-white hover:text-blue-700 hover:bg-blue-100"
                   data-testid="nav-home"
            >
                   Home
              </Button>

            </Link>
            <Link href="/auditor-login">
              <Button 
                variant="ghost" 
                className="text-white hover:text-blue-700 hover:bg-blue-100"
                data-testid="nav-auditor-login"
              >
                Auditor Login
              </Button>
            </Link>
            <Link href="/ngo-login">
              <Button 
                variant="ghost" 
                className="text-white hover:text-blue-700 hover:bg-blue-100"
                data-testid="nav-ngo-login"
              >
                NGO Login
              </Button>
            </Link>
          </div>
          
          <div className="md:hidden">
            <Button variant="ghost" size="sm" data-testid="button-mobile-menu">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}

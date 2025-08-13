import { Scissors, User, Menu } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Header() {
  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-barbershop-blue rounded-lg flex items-center justify-center">
              <Scissors className="text-white text-lg" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-barbershop-gray">Elite Cuts</h1>
              <p className="text-sm text-barbershop-gray-light">Professional Barbershop</p>
            </div>
          </div>
          
          <nav className="hidden md:flex items-center space-x-6">
            <a href="#" className="text-barbershop-gray hover:text-barbershop-blue transition-colors" data-testid="link-services">
              Services
            </a>
            <a href="#" className="text-barbershop-gray hover:text-barbershop-blue transition-colors" data-testid="link-about">
              About
            </a>
            <a href="#" className="text-barbershop-gray hover:text-barbershop-blue transition-colors" data-testid="link-contact">
              Contact
            </a>
            <Button 
              className="bg-barbershop-blue text-white hover:bg-blue-700 transition-colors"
              data-testid="button-login"
            >
              <User className="mr-2 h-4 w-4" />
              Login
            </Button>
          </nav>
          
          <button className="md:hidden" data-testid="button-menu">
            <Menu className="text-barbershop-gray" />
          </button>
        </div>
      </div>
    </header>
  );
}

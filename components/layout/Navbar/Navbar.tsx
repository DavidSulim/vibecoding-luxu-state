'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { useLanguage } from '@/lib/i18n/context';
import LanguageSelector from './LanguageSelector';
import UserMenu from './UserMenu';

export default function Navbar() {
  const { t } = useLanguage();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const currentStatus = searchParams.get('status');

  // Determine active status for nav links
  const isBuyActive = pathname === '/' && currentStatus === 'Buy';
  const isRentActive = pathname === '/' && currentStatus === 'Rent';
  const isSellActive = pathname === '/admin/properties/new';
  const isSavedActive = pathname === '/saved-homes';

  const getLinkClass = (isActive: boolean) =>
    isActive
      ? "text-mosque font-medium text-sm border-b-2 border-mosque px-1 py-1"
      : "text-nordic-dark/70 hover:text-nordic-dark font-medium text-sm hover:border-b-2 hover:border-nordic-dark/20 px-1 py-1 transition-all";

  const getMobileLinkClass = (isActive: boolean) =>
    isActive
      ? "block px-3 py-2 rounded-md text-base font-medium text-mosque bg-mosque/10"
      : "block px-3 py-2 rounded-md text-base font-medium text-nordic-dark hover:bg-black/5";

  return (
    <nav className="sticky top-0 z-50 bg-background-light/95 backdrop-blur-md border-b border-nordic-dark/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <Link href="/" className="flex-shrink-0 flex items-center gap-2 cursor-pointer">
            <div className="w-8 h-8 rounded-lg bg-nordic-dark flex items-center justify-center">
              <span className="material-icons text-white text-lg">apartment</span>
            </div>
            <span className="text-xl font-semibold tracking-tight text-nordic-dark">LuxeEstate</span>
          </Link>
          
          <div className="hidden md:flex items-center space-x-8">
            <Link className={getLinkClass(isBuyActive)} href="/?status=Buy">
              {t('navbar.buy')}
            </Link>
            <Link className={getLinkClass(isRentActive)} href="/?status=Rent">
              {t('navbar.rent')}
            </Link>
            <Link className={getLinkClass(isSellActive)} href="/admin/properties/new">
              {t('navbar.sell')}
            </Link>
            <Link className={getLinkClass(isSavedActive)} href="/saved-homes">
              {t('navbar.savedHomes')}
            </Link>
          </div>

          <div className="flex items-center space-x-6">
            <button className="text-nordic-dark hover:text-mosque transition-colors">
              <span className="material-icons">search</span>
            </button>
            <button className="text-nordic-dark hover:text-mosque transition-colors relative">
              <span className="material-icons">notifications_none</span>
              <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full border-2 border-background-light"></span>
            </button>
            
            <LanguageSelector />

            <UserMenu />

            {/* Mobile menu button */}
            <button 
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="md:hidden flex items-center text-nordic-dark hover:text-mosque transition-colors focus:outline-none cursor-pointer"
              aria-label="Toggle menu"
            >
              <span className="material-icons text-2xl">
                {isMobileMenuOpen ? 'close' : 'menu'}
              </span>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <div className={`md:hidden border-t border-nordic-dark/5 bg-background-light overflow-hidden transition-all duration-300 ${isMobileMenuOpen ? 'h-auto py-2' : 'h-0'}`}>
        <div className="px-4 py-2 space-y-1">
          <Link 
            onClick={() => setIsMobileMenuOpen(false)}
            className={getMobileLinkClass(isBuyActive)} 
            href="/?status=Buy"
          >
            {t('navbar.buy')}
          </Link>
          <Link 
            onClick={() => setIsMobileMenuOpen(false)}
            className={getMobileLinkClass(isRentActive)} 
            href="/?status=Rent"
          >
            {t('navbar.rent')}
          </Link>
          <Link 
            onClick={() => setIsMobileMenuOpen(false)}
            className={getMobileLinkClass(isSellActive)} 
            href="/admin/properties/new"
          >
            {t('navbar.sell')}
          </Link>
          <Link 
            onClick={() => setIsMobileMenuOpen(false)}
            className={getMobileLinkClass(isSavedActive)} 
            href="/saved-homes"
          >
            {t('navbar.savedHomes')}
          </Link>
        </div>
      </div>
    </nav>
  );
}

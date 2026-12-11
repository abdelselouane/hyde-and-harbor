import { Montserrat } from 'next/font/google';
import SiteHeader from '@/components/SiteHeader';
import SiteFooter from '@/components/SiteFooter';
import '@/styles/main.scss';

// Brand type: Garet is the primary face (self-hosted via @font-face in styles/base/_fonts.scss —
// drop the files into /public/fonts); Montserrat is the secondary/body face.
const montserrat = Montserrat({ subsets: ['latin'], variable: '--font-body', weight: ['400', '500', '600', '700'] });

export const metadata = {
  metadataBase: new URL('https://hydeandharbor.com'),
  title: {
    default: 'Hyde & Harbor — Interior Design & Finish Studio, Tampa Bay',
    template: '%s — Hyde & Harbor',
  },
  description:
    'Luxury, made affordable. Design-led finish work for Tampa Bay homes: tile, cabinets, millwork, flooring, closets and feature walls. Transparent pricing, free design session, finished on time.',
  openGraph: {
    siteName: 'Hyde & Harbor',
    locale: 'en_US',
    type: 'website',
  },
};

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'HomeAndConstructionBusiness',
  name: 'Hyde & Harbor',
  description: 'Interior design and finish studio serving the greater Tampa Bay area.',
  url: 'https://hydeandharbor.com',
  email: 'hello@hydeandharbor.com',
  areaServed: [
    'Tampa FL', 'St. Petersburg FL', 'Clearwater FL', 'Lakeland FL', 'Bradenton FL', 'Sarasota FL',
    'Largo FL', 'Pinellas Park FL', 'Dunedin FL', 'Tarpon Springs FL', 'Safety Harbor FL', 'Seminole FL',
    'Oldsmar FL', 'Madeira Beach FL', 'Pass-a-Grille FL', 'Treasure Island FL', 'Indian Rocks Beach FL',
    'Brandon FL', 'Riverview FL', 'Plant City FL', 'Temple Terrace FL', 'Wesley Chapel FL', 'Valrico FL',
    'Apollo Beach FL', 'Greater Carrollwood FL', 'Lutz FL',
    'New Port Richey FL', 'Zephyrhills FL', 'Land O Lakes FL', 'Dade City FL', 'Hudson FL', 'Spring Hill FL',
    'Anna Maria FL', 'Holmes Beach FL', 'Bradenton Beach FL', 'Anna Maria Island FL', 'Longboat Key FL',
  ],
  priceRange: '$$$',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={montserrat.variable} suppressHydrationWarning>
      <body>
        {/* Re-apply the saved theme before first paint so there is no flash. */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "(function(){try{var t=localStorage.getItem('hh-theme');if(t==='dark'||t==='light'){document.documentElement.dataset.theme=t}}catch(e){}})();",
          }}
        />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <div className="wrap">
          <SiteHeader />
          <main>{children}</main>
          <SiteFooter />
        </div>
      </body>
    </html>
  );
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <main className="auth-layout">
      {/* Animated floating orbs */}
      <div className="auth-orb auth-orb-1"></div>
      <div className="auth-orb auth-orb-2"></div>
      <div className="auth-orb auth-orb-3"></div>
      <div className="auth-orb auth-orb-4"></div>
      
      {/* Banking icons floating animation */}
      <div className="banking-icons">
        {/* Dollar signs */}
        <div className="banking-icon icon-1">$</div>
        <div className="banking-icon icon-2">€</div>
        <div className="banking-icon icon-3">£</div>
        <div className="banking-icon icon-4">¥</div>
        <div className="banking-icon icon-5">₹</div>
        
        {/* Credit card outlines */}
        <div className="banking-card card-1">
          <div className="card-chip"></div>
          <div className="card-line"></div>
        </div>
        <div className="banking-card card-2">
          <div className="card-chip"></div>
          <div className="card-line"></div>
        </div>
        
        {/* Chart/graph lines */}
        <svg className="banking-chart chart-1" viewBox="0 0 100 50" preserveAspectRatio="none">
          <polyline points="0,40 20,35 40,25 60,30 80,15 100,20" fill="none" stroke="currentColor" strokeWidth="2"/>
        </svg>
        <svg className="banking-chart chart-2" viewBox="0 0 100 50" preserveAspectRatio="none">
          <polyline points="0,30 25,25 50,35 75,20 100,25" fill="none" stroke="currentColor" strokeWidth="2"/>
        </svg>
        
        {/* Coins */}
        <div className="banking-coin coin-1"></div>
        <div className="banking-coin coin-2"></div>
        <div className="banking-coin coin-3"></div>
      </div>
      
      <div className="auth-container">
        {children}
      </div>
    </main>
  );
}

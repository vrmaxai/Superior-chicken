/* =====================================================================
   ROOT LAYOUT — Superior Chicken (Loharka Road, Amritsar, Punjab)
   North Indian · Tandoori · Chinese · Sizzlers & Pasta · Open till 10:45 PM
   ===================================================================== */

export const metadata = {
  title: "Superior Chicken | AI Review Generator",
  description:
    "Share your experience with Superior Chicken opposite Gali No. 3, Rajiv / Ranjit Vihar, Opp. Azad Complex, Loharka Road, Amritsar, Punjab — Chicken Tandoori, Afghani, Butter & Karahi Chicken, Tawa Chicken, Keema Kaleji, Mutton Rogan Josh, Chilli Chicken, Veg & Paneer mains, Biryani, Keema Naan, Sizzlers, Pasta and Shakes.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: "#871019",
        }}
      >
        {children}
      </body>
    </html>
  );
}

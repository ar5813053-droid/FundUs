import type { Campaign, CampaignCategory } from "@/types";

/** Demo campaigns — clearly labelled sample data only. All are "approved" for public display. */
export const DEMO_CAMPAIGNS: Campaign[] = [
  {
    id: "c1",
    slug: "help-aarav-heart-surgery",
    title: "Help Aarav get life-saving heart surgery",
    shortDescription:
      "3-year-old Aarav needs urgent congenital heart surgery. Your support can give him a healthy future.",
    story: `Aarav is a cheerful 3-year-old from Pune who was diagnosed with a congenital heart defect shortly after birth. Doctors have recommended corrective surgery as soon as possible.

His parents have already spent their savings on diagnostics and travel. The estimated cost of surgery and post-operative care is beyond what the family can afford alone.

This is a **demo campaign** for the FundUs platform. No real donations are processed here.

Funds raised (in a live campaign) would go toward hospital fees, surgeon charges, medicines, and recovery support.`,
    category: "medical",
    goal: 850000,
    raised: 412500,
    currency: "INR",
    imageUrl: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=800&h=500&fit=crop",
    beneficiaryName: "Aarav Sharma",
    organizerName: "Priya Sharma",
    location: "Pune, Maharashtra",
    status: "approved",
    verified: true,
    createdAt: "2026-11-10",
    endDate: "2026-12-31",
    donationLink: "https://example.com/donate/demo-aarav",
    updates: [
      {
        id: "u1",
        title: "Hospital evaluation completed",
        body: "Aarav completed pre-surgery evaluation. Doctors confirmed the procedure window.",
        createdAt: "2026-11-20",
      },
    ],
  },
  {
    id: "c2",
    slug: "rebuild-school-flood-assam",
    title: "Rebuild a primary school after floods in Assam",
    shortDescription:
      "Floods damaged a village school. Help 120 children return to safe classrooms.",
    story: `Heavy monsoon floods damaged the only primary school in a village in Assam. Classrooms need repair, and learning materials were lost.

This is a **demo campaign**. Community members are coordinating reconstruction so children can resume classes safely.`,
    category: "education",
    goal: 500000,
    raised: 187000,
    currency: "INR",
    imageUrl: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=800&h=500&fit=crop",
    beneficiaryName: "Village Education Committee",
    organizerName: "Rina Das",
    location: "Barpeta, Assam",
    status: "approved",
    verified: true,
    createdAt: "2026-10-28",
    endDate: "2027-01-15",
    donationLink: "https://example.com/donate/demo-school",
  },
  {
    id: "c3",
    slug: "rescue-street-dogs-mumbai",
    title: "Emergency medical care for rescued street dogs",
    shortDescription:
      "A local shelter needs support for surgeries and recovery for injured street dogs.",
    story: `A volunteer-run shelter in Mumbai has taken in several injured street dogs that need surgery and post-operative care.

This is a **demo campaign** showcasing animal welfare fundraising on FundUs.`,
    category: "animal",
    goal: 250000,
    raised: 198000,
    currency: "INR",
    imageUrl: "https://images.unsplash.com/photo-1548199973-03cce0bbc87b?w=800&h=500&fit=crop",
    beneficiaryName: "Paws & Care Shelter",
    organizerName: "Ankit Mehta",
    location: "Mumbai, Maharashtra",
    status: "approved",
    verified: true,
    createdAt: "2026-11-01",
    donationLink: "https://example.com/donate/demo-dogs",
  },
  {
    id: "c4",
    slug: "community-kitchen-winter",
    title: "Community kitchen for winter nights",
    shortDescription:
      "Warm meals for people experiencing homelessness during winter in Delhi NCR.",
    story: `Volunteers run a community kitchen during peak winter months. Funds help purchase groceries, fuel, and packaging.

**Demo campaign only.**`,
    category: "community",
    goal: 150000,
    raised: 92000,
    currency: "INR",
    imageUrl: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?w=800&h=500&fit=crop",
    beneficiaryName: "Warmth Collective",
    organizerName: "Sana Khan",
    location: "Delhi NCR",
    status: "approved",
    verified: true,
    createdAt: "2026-11-15",
    donationLink: "https://example.com/donate/demo-kitchen",
  },
  {
    id: "c5",
    slug: "scholarship-first-gen-student",
    title: "Scholarship support for a first-generation student",
    shortDescription:
      "Help a first-generation college student cover tuition and hostel fees for one year.",
    story: `Meera is the first in her family to attend university. Partial scholarship covers some costs; remaining tuition and hostel fees are still needed.

**Demo campaign.**`,
    category: "education",
    goal: 180000,
    raised: 45000,
    currency: "INR",
    imageUrl: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&h=500&fit=crop",
    beneficiaryName: "Meera Patel",
    organizerName: "Meera Patel",
    location: "Ahmedabad, Gujarat",
    status: "approved",
    verified: true,
    createdAt: "2026-11-05",
    donationLink: "https://example.com/donate/demo-scholarship",
  },
  {
    id: "c6",
    slug: "farm-equipment-drought-relief",
    title: "Farm equipment repair after drought season",
    shortDescription:
      "Support a small farmer cooperative repairing irrigation equipment after a harsh drought.",
    story: `A cooperative of small farmers needs repairs for shared irrigation equipment damaged during an extended drought.

**Demo campaign for FundUs.**`,
    category: "disaster",
    goal: 320000,
    raised: 110000,
    currency: "INR",
    imageUrl: "https://images.unsplash.com/photo-1500937386664-56d1dfef336f?w=800&h=500&fit=crop",
    beneficiaryName: "Green Fields Cooperative",
    organizerName: "Vikram Singh",
    location: "Marathwada, Maharashtra",
    status: "approved",
    verified: false,
    createdAt: "2026-10-20",
    donationLink: "https://example.com/donate/demo-farm",
  },
];

export const CATEGORIES: { id: CampaignCategory; label: string; description: string }[] = [
  { id: "medical", label: "Medical", description: "Treatments, surgeries, and hospital care" },
  { id: "education", label: "Education", description: "Fees, schools, and learning resources" },
  { id: "disaster", label: "Disaster Relief", description: "Emergency support after natural disasters" },
  { id: "animal", label: "Animals", description: "Rescue, shelter, and veterinary care" },
  { id: "community", label: "Community", description: "Local initiatives and social causes" },
  { id: "memorial", label: "Memorial", description: "Honouring loved ones through giving" },
  { id: "other", label: "Other", description: "Other verified fundraising needs" },
];

export function getCampaignBySlug(slug: string): Campaign | undefined {
  return DEMO_CAMPAIGNS.find((c) => c.slug === slug);
}

export function getCampaignsByCategory(category: CampaignCategory): Campaign[] {
  return DEMO_CAMPAIGNS.filter((c) => c.category === category && c.status === "approved");
}

export function getApprovedCampaigns(): Campaign[] {
  return DEMO_CAMPAIGNS.filter((c) => c.status === "approved");
}

/** Pending campaigns for admin demo only — never shown on public explore */
export const PENDING_DEMO_CAMPAIGNS: Campaign[] = [
  {
    id: "p1",
    slug: "pending-demo-medical",
    title: "[Pending] Support for physiotherapy sessions",
    shortDescription: "Demo pending campaign for admin review queue.",
    story: "This campaign is pending admin approval and is not public.",
    category: "medical",
    goal: 100000,
    raised: 0,
    currency: "INR",
    imageUrl: "https://images.unsplash.com/photo-1576091160550-2173dba999ef?w=800&h=500&fit=crop",
    beneficiaryName: "Demo Beneficiary",
    organizerName: "Demo Organizer",
    location: "Bengaluru, Karnataka",
    status: "pending",
    verified: false,
    createdAt: "2026-12-01",
  },
];

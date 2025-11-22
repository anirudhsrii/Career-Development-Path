import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Predefined roadmaps for each role
const roleRoadmaps: Record<string, Array<{ phase: string; duration: string; skills: string[] }>> = {
  "Frontend Developer": [
    {
      phase: "Phase 1: Foundation",
      duration: "1-2 months",
      skills: ["HTML fundamentals", "CSS basics and layouts", "JavaScript fundamentals", "Git version control"],
    },
    {
      phase: "Phase 2: Modern Framework",
      duration: "2-3 months",
      skills: ["React component architecture", "State management", "API integration", "Responsive design"],
    },
    {
      phase: "Phase 3: Advanced Topics",
      duration: "2-3 months",
      skills: ["Performance optimization", "Testing (Jest, React Testing Library)", "Build portfolio projects", "Deployment strategies"],
    },
  ],
  "Backend Developer": [
    {
      phase: "Phase 1: Fundamentals",
      duration: "1-2 months",
      skills: ["Java basics", "Object-Oriented Programming", "Git version control", "Basic algorithms"],
    },
    {
      phase: "Phase 2: Framework & Databases",
      duration: "2 months",
      skills: ["Spring Boot framework", "SQL and database design", "RESTful API development", "Authentication & authorization"],
    },
    {
      phase: "Phase 3: Production Ready",
      duration: "1-2 months",
      skills: ["Deployment and DevOps basics", "System design fundamentals", "Testing strategies", "Build and deploy projects"],
    },
  ],
  "Data Analyst": [
    {
      phase: "Phase 1: Core Skills",
      duration: "1-2 months",
      skills: ["Excel advanced functions", "SQL fundamentals", "Statistics basics", "Data visualization principles"],
    },
    {
      phase: "Phase 2: Programming & Tools",
      duration: "2-3 months",
      skills: ["Python for data analysis", "Pandas and NumPy", "Dashboard creation (Tableau/Power BI)", "Data cleaning techniques"],
    },
    {
      phase: "Phase 3: Advanced Analysis",
      duration: "2 months",
      skills: ["Statistical modeling", "Business intelligence", "Case studies and projects", "Storytelling with data"],
    },
  ],
  "Full Stack Developer": [
    {
      phase: "Phase 1: Frontend Fundamentals",
      duration: "2-3 months",
      skills: ["HTML, CSS, JavaScript mastery", "React or similar framework", "Responsive design", "Git version control"],
    },
    {
      phase: "Phase 2: Backend & Databases",
      duration: "2-3 months",
      skills: ["Node.js or similar backend language", "RESTful API design", "SQL and database management", "Authentication systems"],
    },
    {
      phase: "Phase 3: Integration & Deployment",
      duration: "2-3 months",
      skills: ["Frontend-backend integration", "DevOps basics and CI/CD", "Cloud deployment", "Full-stack project portfolio"],
    },
  ],
};

// Helper function to normalize role names for flexible matching
function normalizeRoleName(input: string): string | null {
  const normalized = input.toLowerCase().trim().replace(/[-_]/g, " ");
  
  // Direct matching
  for (const role of Object.keys(roleRoadmaps)) {
    if (role.toLowerCase() === normalized) {
      return role;
    }
  }
  
  // Fuzzy matching for common variations
  if (normalized.includes("fullstack") || normalized.includes("full stack")) {
    return "Full Stack Developer";
  }
  if (normalized.includes("frontend") || normalized.includes("front end")) {
    return "Frontend Developer";
  }
  if (normalized.includes("backend") || normalized.includes("back end")) {
    return "Backend Developer";
  }
  if (normalized.includes("data") && normalized.includes("analyst")) {
    return "Data Analyst";
  }
  
  return null;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { targetRole } = await req.json();

    console.log("Generating roadmap for:", targetRole);

    // Normalize the target role to match predefined roles
    const normalizedRole = normalizeRoleName(targetRole);

    if (!normalizedRole) {
      return new Response(
        JSON.stringify({
          error: `Roadmap for "${targetRole}" not found. Available roles: ${Object.keys(roleRoadmaps).join(", ")}. You can also try: fullstack, frontend, backend, data analyst`,
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const roadmap = roleRoadmaps[normalizedRole];

    console.log("Generated roadmap:", roadmap);

    return new Response(JSON.stringify(roadmap), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error in roadmap function:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});

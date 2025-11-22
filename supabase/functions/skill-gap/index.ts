import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

// Predefined skill requirements for each role
const roleSkills: Record<string, string[]> = {
  "Frontend Developer": ["HTML", "CSS", "JavaScript", "React", "Git"],
  "Backend Developer": ["Java", "Spring Boot", "SQL", "APIs", "Git"],
  "Data Analyst": ["Excel", "SQL", "Python", "Dashboards", "Statistics"],
  "Full Stack Developer": ["HTML", "CSS", "JavaScript", "React", "Node.js", "SQL", "APIs", "Git"],
};

// Helper function to normalize role names for flexible matching
function normalizeRoleName(input: string): string | null {
  const normalized = input.toLowerCase().trim().replace(/[-_]/g, " ");
  
  // Direct matching
  for (const role of Object.keys(roleSkills)) {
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
    const { targetRole, currentSkills } = await req.json();

    console.log("Analyzing skill gap for:", { targetRole, currentSkills });

    // Normalize the target role to match predefined roles
    const normalizedRole = normalizeRoleName(targetRole);

    if (!normalizedRole) {
      return new Response(
        JSON.stringify({
          error: `Role "${targetRole}" not found. Available roles: ${Object.keys(roleSkills).join(", ")}. You can also try: fullstack, frontend, backend, data analyst`,
        }),
        {
          status: 400,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        }
      );
    }

    const requiredSkills = roleSkills[normalizedRole];
    const normalizedCurrentSkills = currentSkills.map((s: string) => s.toLowerCase());

    // Find missing skills
    const missing = requiredSkills.filter(
      (skill) => !normalizedCurrentSkills.includes(skill.toLowerCase())
    );

    // Find existing skills
    const existing = requiredSkills.filter((skill) =>
      normalizedCurrentSkills.includes(skill.toLowerCase())
    );

    const response = {
      targetRole: normalizedRole,
      missing,
      existing,
    };

    console.log("Skill gap analysis result:", response);

    return new Response(JSON.stringify(response), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("Error in skill-gap function:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      }
    );
  }
});

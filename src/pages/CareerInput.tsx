import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { X } from "lucide-react";

const CareerInput = () => {
  const navigate = useNavigate();
  const [targetRole, setTargetRole] = useState("");
  const [currentSkill, setCurrentSkill] = useState("");
  const [currentSkills, setCurrentSkills] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const addSkill = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && currentSkill.trim()) {
      e.preventDefault();
      if (!currentSkills.includes(currentSkill.trim())) {
        setCurrentSkills([...currentSkills, currentSkill.trim()]);
        console.log("Skill added:", currentSkill.trim());
      }
      setCurrentSkill("");
    }
  };

  const addSkillOnBlur = () => {
    if (currentSkill.trim() && !currentSkills.includes(currentSkill.trim())) {
      setCurrentSkills([...currentSkills, currentSkill.trim()]);
      console.log("Skill added on blur:", currentSkill.trim());
      setCurrentSkill("");
    }
  };

  const removeSkill = (skillToRemove: string) => {
    setCurrentSkills(currentSkills.filter(skill => skill !== skillToRemove));
  };

  const handleAnalyze = async () => {
    if (!targetRole || currentSkills.length === 0) {
      console.log("Cannot analyze - missing data:", { targetRole, skillsCount: currentSkills.length });
      return;
    }

    console.log("Starting analysis with:", { targetRole, currentSkills });
    setIsLoading(true);
    
    // Small delay to ensure state updates
    setTimeout(() => {
      navigate("/dashboard", {
        state: {
          targetRole,
          currentSkills,
        },
      });
    }, 100);
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader className="space-y-1">
          <CardTitle className="text-3xl font-bold text-center">Career Path Analyzer</CardTitle>
          <CardDescription className="text-center text-base">
            Discover your skill gaps and get a personalized roadmap for your target role
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="targetRole" className="text-base">Target Role</Label>
            <Input
              id="targetRole"
              placeholder="e.g., Backend Developer, Frontend Developer, Full Stack Developer, Data Analyst"
              value={targetRole}
              onChange={(e) => setTargetRole(e.target.value)}
              className="text-base"
            />
            <p className="text-sm text-muted-foreground">
              Supported roles: Frontend Developer, Backend Developer, Full Stack Developer, Data Analyst
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="currentSkills" className="text-base">Current Skills</Label>
            <Input
              id="currentSkills"
              placeholder="Type a skill and press Enter"
              value={currentSkill}
              onChange={(e) => setCurrentSkill(e.target.value)}
              onKeyDown={addSkill}
              onBlur={addSkillOnBlur}
              className="text-base"
            />
            <p className="text-sm text-muted-foreground">
              Press Enter or click away to add each skill • {currentSkills.length} skill{currentSkills.length !== 1 ? 's' : ''} added
            </p>
            
            {currentSkills.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {currentSkills.map((skill) => (
                  <Badge
                    key={skill}
                    variant="secondary"
                    className="px-3 py-1 text-sm"
                  >
                    {skill}
                    <button
                      onClick={() => removeSkill(skill)}
                      className="ml-2 hover:text-destructive"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          <Button
            onClick={handleAnalyze}
            disabled={!targetRole || currentSkills.length === 0 || isLoading}
            className="w-full text-base py-6"
            size="lg"
          >
            {isLoading ? "Analyzing..." : "Analyze My Career Path"}
          </Button>
          
          {(!targetRole || currentSkills.length === 0) && (
            <p className="text-sm text-center text-muted-foreground">
              {!targetRole && currentSkills.length === 0 
                ? "Please enter a target role and add at least one skill"
                : !targetRole 
                  ? "Please enter a target role"
                  : "Please add at least one skill"}
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default CareerInput;

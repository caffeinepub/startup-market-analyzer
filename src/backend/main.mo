import Map "mo:core/Map";
import Array "mo:core/Array";
import Text "mo:core/Text";

actor {
  type StartupInput = {
    id : Text;
    name : Text;
    industry : Text;
    description : Text;
    targetMarket : Text;
    businessModel : Text;
    stage : Text;
    createdAt : Int;
  };

  type RoadmapMilestone = {
    title : Text;
    description : Text;
    timelineMonths : Nat;
    phase : Text;
  };

  type AnalysisResult = {
    id : Text;
    startupId : Text;
    viabilityScore : Nat;
    tamEstimate : Text;
    samEstimate : Text;
    somEstimate : Text;
    swotStrengths : [Text];
    swotWeaknesses : [Text];
    swotOpportunities : [Text];
    swotThreats : [Text];
    roadmapMilestones : [RoadmapMilestone];
    suggestions : [Text];
    createdAt : Int;
  };

  let analyses = Map.empty<Text, AnalysisResult>();

  func calculateViability(input : StartupInput) : Nat {
    var score = 50;
    score += switch (input.stage) {
      case ("mvp") { 10 };
      case ("early") { 10 };
      case ("growth") { 10 };
      case ("scale") { 10 };
      case (_) { 0 };
    };
    if (input.description.size() > 100) { score += 10 };
    if (input.targetMarket.size() > 0) { score += 10 };
    switch (input.businessModel) {
      case ("SaaS") { score += 5 };
      case ("subscription") { score += 5 };
      case ("marketplace") { score += 5 };
      case (_) {};
    };
    if (score > 100) { 100 } else { score };
  };

  func estimateMarket(industry : Text) : (Text, Text, Text) {
    if (industry.contains(#text "tech")) {
      ("$1B", "$500M", "$100M");
    } else if (industry.contains(#text "health")) {
      ("$800M", "$400M", "$80M");
    } else { ("$500M", "$200M", "$50M") };
  };

  func generateSwot(stage : Text, industry : Text) : ([Text], [Text], [Text], [Text]) {
    let strengths = ["Innovative approach", "Expert team"];
    var weaknesses = ["Limited funding"];
    var opportunities = ["Expanding market", "Tech advancements"];
    var threats = ["Competition", "Regulatory issues"];

    switch (stage) {
      case ("mvp") { weaknesses := weaknesses.concat(["Unvalidated product"]) };
      case ("growth") { () };
      case (_) {};
    };

    if (industry.contains(#text "tech")) {
      ();
    };

    (strengths, weaknesses, opportunities, threats);
  };

  func generateRoadmap(stage : Text) : [RoadmapMilestone] {
    let phases = [
      { title = "Validate"; description = "Idea validation"; timelineMonths = 3; phase = "Validate" },
      { title = "Build"; description = "Product development"; timelineMonths = 6; phase = "Build" },
      { title = "Launch"; description = "Go to market"; timelineMonths = 9; phase = "Launch" },
      { title = "Scale"; description = "Growth phase"; timelineMonths = 12; phase = "Scale" },
    ];

    switch (stage) {
      case ("mvp") { phases };
      case ("growth") { phases };
      case (_) { phases.concat([{ title = "Iterate"; description = "Continuous improvement"; timelineMonths = 15; phase = "Iterate" }]) };
    };
  };

  func generateSuggestions(stage : Text, industry : Text) : [Text] {
    let baseSuggestions = ["Focus on core problem", "Build MVP quickly", "Validate with users", "Monitor competition", "Leverage technology"];
    let stageSuggestions = switch (stage) {
      case ("mvp") { ["Refine target market", "Iterate fast"] };
      case ("growth") { ["Optimize sales", "Expand partnerships"] };
      case (_) { [] };
    };

    let industrySuggestions = if (industry.contains(#text "health")) {
      ["Address regulatory requirements"];
    } else if (industry.contains(#text "fintech")) {
      ["Prioritize security"];
    } else { [] };

    baseSuggestions.concat(stageSuggestions).concat(industrySuggestions);
  };

  public shared ({ caller }) func submitAnalysis(input : StartupInput) : async AnalysisResult {
    let viabilityScore = calculateViability(input);
    let (tam, sam, som) = estimateMarket(input.industry);
    let (strengths, weaknesses, opportunities, threats) = generateSwot(input.stage, input.industry);
    let milestones = generateRoadmap(input.stage);
    let suggestions = generateSuggestions(input.stage, input.industry);

    let analysis : AnalysisResult = {
      id = input.id;
      startupId = input.id;
      viabilityScore;
      tamEstimate = tam;
      samEstimate = sam;
      somEstimate = som;
      swotStrengths = strengths;
      swotWeaknesses = weaknesses;
      swotOpportunities = opportunities;
      swotThreats = threats;
      roadmapMilestones = milestones;
      suggestions;
      createdAt = input.createdAt;
    };

    analyses.add(input.id, analysis);
    analysis;
  };

  public query ({ caller }) func getAnalysis(id : Text) : async ?AnalysisResult {
    analyses.get(id);
  };

  public query ({ caller }) func listAnalyses() : async [AnalysisResult] {
    analyses.values().toArray();
  };

  public shared ({ caller }) func deleteAnalysis(id : Text) : async Bool {
    switch (analyses.get(id)) {
      case (null) { false };
      case (?_) {
        analyses.remove(id);
        true;
      };
    };
  };
};

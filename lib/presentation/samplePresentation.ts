import { Presentation } from "./presentationTypes";

export const samplePresentation: Presentation = {
  id: "demo-supply-chain",
  title: "Supply Chain Resilience 2026",
  slides: [
    {
      id: "slide-1",
      index: 0,
      title: "Welcome",
      script:
        "Welcome everyone. Today we will explore how modern supply chains are adapting to global disruption. Thank you for joining this session on supply chain resilience.",
      anchors: ["welcome", "supply chain resilience", "joining this session"],
    },
    {
      id: "slide-2",
      index: 1,
      title: "The Supply Chain Crisis",
      script:
        "Over the past three years, organizations faced unprecedented supply chain crisis conditions. Shipping delays disrupted manufacturing timelines and inventory shortage became the new normal across retail and industrial sectors.",
      anchors: [
        "supply chain crisis",
        "shipping delays",
        "inventory shortage",
      ],
    },
    {
      id: "slide-3",
      index: 2,
      title: "2024 Figures",
      script:
        "Let us look at the 2024 figures. Global freight costs rose eighteen percent while lead times extended by an average of six weeks. These 2024 figures highlight the urgency of building resilient networks.",
      anchors: ["2024 figures", "freight costs", "lead times"],
    },
    {
      id: "slide-4",
      index: 3,
      title: "Regional Impact",
      script:
        "Regional impact varied significantly. Asia Pacific ports experienced the longest congestion while European rail corridors saw improved throughput after infrastructure investments.",
      anchors: ["regional impact", "Asia Pacific ports", "European rail"],
    },
    {
      id: "slide-5",
      index: 4,
      title: "Technology Solutions",
      script:
        "Technology solutions are central to recovery. Predictive analytics, digital twins, and real-time visibility platforms help teams anticipate bottlenecks before they cascade through the network.",
      anchors: [
        "technology solutions",
        "predictive analytics",
        "digital twins",
      ],
    },
    {
      id: "slide-6",
      index: 5,
      title: "Vendor Diversification",
      script:
        "Vendor diversification reduces single-source risk. Leading firms now maintain dual sourcing strategies and regional supplier hubs to absorb localized shocks without halting production.",
      anchors: [
        "vendor diversification",
        "dual sourcing",
        "regional supplier hubs",
      ],
    },
    {
      id: "slide-7",
      index: 6,
      title: "Case Study: Retail Recovery",
      script:
        "Our case study on retail recovery shows how one global retailer cut stockouts by forty percent. They combined demand sensing with flexible logistics contracts and cross-docking at strategic fulfillment centers.",
      anchors: [
        "case study",
        "retail recovery",
        "stockouts",
        "fulfillment centers",
      ],
    },
    {
      id: "slide-8",
      index: 7,
      title: "Closing & Next Steps",
      script:
        "In closing, resilience is a continuous journey not a one-time project. Next steps include auditing your tier-two suppliers, piloting visibility tools, and establishing a cross-functional response playbook. Thank you.",
      anchors: ["closing", "next steps", "resilience is a continuous journey"],
    },
  ],
};

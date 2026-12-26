import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  AvatarGroup,
  Badge,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
  DatePicker,
  Dialog,
  Drawer,
  EmptyState,
  Field,
  Input,
  Marquee,
  Navbar,
  Popover,
  Progress,
  RadioGroup,
  Select,
  Slider,
  Stepper,
  ToastProvider,
  useToast
} from "../../lib";
import "../apps.css";

interface EventItem {
  id: string;
  title: string;
  category: "Engineering" | "Design" | "AI";
  city: string;
  date: string;
  price: number;
  capacity: number;
  taken: number;
  speakers: Array<{ alt: string; initials: string }>;
}

const EVENTS: EventItem[] = [
  {
    id: "e1",
    title: "Antwerp Frontend Systems Meetup",
    category: "Engineering",
    city: "Antwerp",
    date: "2027-01-14",
    price: 0,
    capacity: 120,
    taken: 98,
    speakers: [
      { alt: "Luka Gosseye", initials: "LG" },
      { alt: "Sofie Peeters", initials: "SP" },
      { alt: "Bram Vermeulen", initials: "BV" },
      { alt: "Elena De Vries", initials: "ED" }
    ]
  },
  {
    id: "e2",
    title: "Design Tokens & WAI-ARIA Workshop",
    category: "Design",
    city: "Ghent",
    date: "2027-01-18",
    price: 45,
    capacity: 40,
    taken: 31,
    speakers: [
      { alt: "Sofie Peeters", initials: "SP" },
      { alt: "Luka Gosseye", initials: "LG" }
    ]
  },
  {
    id: "e3",
    title: "Human-in-the-Loop AI Summit",
    category: "AI",
    city: "Antwerp",
    date: "2027-01-24",
    price: 85,
    capacity: 250,
    taken: 210,
    speakers: [
      { alt: "Jonas Maes", initials: "JM" },
      { alt: "Bram Vermeulen", initials: "BV" },
      { alt: "Luka Gosseye", initials: "LG" }
    ]
  },
  {
    id: "e4",
    title: "TypeScript 5 & Vite Performance Lab",
    category: "Engineering",
    city: "Brussels",
    date: "2027-02-02",
    price: 30,
    capacity: 60,
    taken: 42,
    speakers: [
      { alt: "Luka Gosseye", initials: "LG" },
      { alt: "Elena De Vries", initials: "ED" }
    ]
  },
  {
    id: "e5",
    title: "Zero-Dependency Component Architecture",
    category: "Design",
    city: "Leuven",
    date: "2027-02-09",
    price: 25,
    capacity: 80,
    taken: 64,
    speakers: [
      { alt: "Luka Gosseye", initials: "LG" },
      { alt: "Sofie Peeters", initials: "SP" },
      { alt: "Jonas Maes", initials: "JM" }
    ]
  },
  {
    id: "e6",
    title: "Autonomous Ventures Demo Night",
    category: "AI",
    city: "Antwerp",
    date: "2027-02-15",
    price: 0,
    capacity: 150,
    taken: 138,
    speakers: [
      { alt: "Jonas Maes", initials: "JM" },
      { alt: "Luka Gosseye", initials: "LG" }
    ]
  }
];

const CART_KEY = "gosseye-events-bag-v1";

function EventsInner() {
  const [theme, setTheme] = useState<"dark" | "light">(() => {
    try {
      return localStorage.getItem("luka-bw-theme") === "light" ? "light" : "dark";
    } catch {
      return "dark";
    }
  });
  const [category, setCategory] = useState("All");
  const [maxPrice, setMaxPrice] = useState(100);
  const [afterDate, setAfterDate] = useState("");
  const [bagOpen, setBagOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState(0);
  const [attendeeName, setAttendeeName] = useState("");
  const [attendeeEmail, setAttendeeEmail] = useState("");
  const [delivery, setDelivery] = useState("wallet");

  const [bag, setBag] = useState<Record<string, number>>(() => {
    try {
      const saved = localStorage.getItem(CART_KEY);
      if (saved) return JSON.parse(saved) as Record<string, number>;
    } catch {
      // ignore
    }
    return { e1: 1 };
  });

  const { toast } = useToast();

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    try {
      localStorage.setItem("luka-bw-theme", theme);
    } catch {
      // ignore
    }
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(bag));
    } catch {
      // ignore
    }
  }, [bag]);

  const filtered = useMemo(() => {
    return EVENTS.filter((ev) => {
      if (category !== "All" && ev.category !== category) return false;
      if (ev.price > maxPrice) return false;
      if (afterDate && ev.date < afterDate) return false;
      return true;
    });
  }, [category, maxPrice, afterDate]);

  const totalTickets = Object.values(bag).reduce((a, b) => a + b, 0);
  const subtotal = Object.entries(bag).reduce((sum, [id, qty]) => {
    const ev = EVENTS.find((e) => e.id === id);
    return sum + (ev ? ev.price * qty : 0);
  }, 0);

  const addTicket = (ev: EventItem) => {
    setBag((prev) => ({ ...prev, [ev.id]: (prev[ev.id] || 0) + 1 }));
    toast({ title: "Added to bag", description: ev.title, tone: "success" });
  };

  const updateQty = (id: string, delta: number) => {
    setBag((prev) => {
      const nextQty = (prev[id] || 0) + delta;
      const copy = { ...prev };
      if (nextQty <= 0) delete copy[id];
      else copy[id] = nextQty;
      return copy;
    });
  };

  return (
    <>
      <Navbar
        sticky
        brand="EventsGrid"
        brandHref="/events/"
        statusText="Built on @gosseye/ui"
        activeId="events"
        items={[
          { id: "portfolio", label: "Portfolio", href: "/portfolio/" },
          { id: "ui", label: "UI Library", href: "/ui/" },
          { id: "pulse", label: "Pulse", href: "/pulse/" },
          { id: "events", label: "EventsGrid", href: "/events/" }
        ]}
        actions={
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Button size="sm" variant="primary" onClick={() => setBagOpen(true)}>
              Bag ({totalTickets})
            </Button>
            <Button
              size="sm"
              variant="secondary"
              onClick={() => setTheme((t) => (t === "dark" ? "light" : "dark"))}
            >
              {theme === "dark" ? "DARK" : "LIGHT"}
            </Button>
          </div>
        }
      />

      <main className="app-shell">
        <section
          className="app-toolbar"
          style={{ alignItems: "flex-end", paddingBottom: 20, borderBottom: "1px solid var(--ui-border)" }}
        >
          <div style={{ maxWidth: 640 }}>
            <Badge tone="neutral" size="sm">EVENTSGRID // BUILT ON @GOSSEYE/UI</Badge>
            <h1 style={{ margin: "10px 0 8px", fontSize: "clamp(24px, 3.2vw, 34px)", letterSpacing: "-0.03em", lineHeight: 1.15 }}>
              Discover engineering &amp; design events across Belgium.
            </h1>
            <p style={{ margin: 0, color: "var(--ui-ink-muted)" }}>
              Filter by track, budget, and date, reserve seats in your ticket bag, and complete checkout—all powered by @gosseye/ui primitives.
            </p>
          </div>
          <Button onClick={() => setBagOpen(true)}>
            Open Ticket Bag ({totalTickets})
          </Button>
        </section>

        <Marquee
          items={[
            "ANTWERP · GHENT · BRUSSELS · LEUVEN",
            "ZERO-DEPENDENCY UI",
            "LIVE SEAT TRACKING",
            "ACCESSIBLE CHECKOUT"
          ]}
        />

        <section className="app-filter-bar" aria-label="Event filters">
          <div>
            <Select
              label="Track"
              value={category}
              onValueChange={setCategory}
              options={[
                { value: "All", label: "All Tracks" },
                { value: "Engineering", label: "Engineering" },
                { value: "Design", label: "Design" },
                { value: "AI", label: "AI" }
              ]}
            />
          </div>

          <Slider
            label="Max ticket price"
            value={maxPrice}
            min={0}
            max={100}
            step={5}
            formatValue={(v) => (v === 0 ? "Free" : `€${v}`)}
            onValueChange={setMaxPrice}
          />

          <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
            <Popover
              trigger={afterDate ? `From: ${afterDate}` : "Filter by Date ▾"}
              content={
                <DatePicker
                  initialYear={2027}
                  initialMonth={0}
                  value={afterDate}
                  onValueChange={setAfterDate}
                />
              }
            />
            {(category !== "All" || maxPrice < 100 || afterDate) && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setCategory("All");
                  setMaxPrice(100);
                  setAfterDate("");
                }}
              >
                Reset
              </Button>
            )}
          </div>
        </section>

        {filtered.length === 0 ? (
          <EmptyState
            icon="∅"
            title="No events match your filters"
            description="Try raising the max ticket price or clearing the date filter."
            action={
              <Button
                size="sm"
                variant="secondary"
                onClick={() => {
                  setCategory("All");
                  setMaxPrice(100);
                  setAfterDate("");
                }}
              >
                Reset Filters
              </Button>
            }
          />
        ) : (
          <div className="app-events-grid">
            {filtered.map((ev) => {
              const pct = Math.round((ev.taken / ev.capacity) * 100);
              return (
                <Card key={ev.id} elevated interactive>
                  <CardHeader>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 8 }}>
                      <Badge size="sm" tone="neutral">{ev.category}</Badge>
                      <Badge size="sm" tone={ev.price === 0 ? "success" : "accent"}>
                        {ev.price === 0 ? "Free" : `€${ev.price}`}
                      </Badge>
                    </div>
                    <CardTitle style={{ marginTop: 6 }}>{ev.title}</CardTitle>
                    <CardDescription>
                      {ev.city} · {ev.date}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                      <Progress value={pct} label={`${ev.capacity - ev.taken} seats left`} />
                      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                        <span style={{ fontSize: 12, color: "var(--ui-ink-muted)" }}>Speakers</span>
                        <AvatarGroup size="sm" max={3} items={ev.speakers} />
                      </div>
                    </div>
                  </CardContent>
                  <CardFooter>
                    <Button size="sm" variant="primary" onClick={() => addTicket(ev)}>
                      Reserve Seat
                    </Button>
                  </CardFooter>
                </Card>
              );
            })}
          </div>
        )}
      </main>

      <Drawer
        open={bagOpen}
        onOpenChange={setBagOpen}
        title="Ticket Bag"
        description={`${totalTickets} reserved seat(s)`}
        footer={
          totalTickets > 0 && (
            <Button
              onClick={() => {
                setBagOpen(false);
                setCheckoutStep(0);
                setCheckoutOpen(true);
              }}
            >
              Checkout (€{subtotal})
            </Button>
          )
        }
      >
        {totalTickets === 0 ? (
          <EmptyState
            title="Your bag is empty"
            description="Reserve a seat from any event card to get started."
          />
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {Object.entries(bag).map(([id, qty]) => {
              const ev = EVENTS.find((e) => e.id === id);
              if (!ev) return null;
              return (
                <Card key={id}>
                  <CardContent>
                    <div style={{ display: "flex", justifyContent: "space-between", gap: 10 }}>
                      <div>
                        <strong style={{ fontSize: 13.5 }}>{ev.title}</strong>
                        <div style={{ fontSize: 12, color: "var(--ui-ink-muted)" }}>
                          {ev.price === 0 ? "Free" : `€${ev.price}`} each
                        </div>
                      </div>
                      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                        <Button size="sm" variant="secondary" onClick={() => updateQty(id, -1)}>
                          −
                        </Button>
                        <span style={{ fontFamily: "var(--ui-font-mono)", minWidth: 18, textAlign: "center" }}>
                          {qty}
                        </span>
                        <Button size="sm" variant="secondary" onClick={() => updateQty(id, 1)}>
                          +
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}
      </Drawer>

      <Dialog
        open={checkoutOpen}
        onOpenChange={setCheckoutOpen}
        title="Reserve Tickets"
        description="Demo checkout built with @gosseye/ui."
        footer={
          checkoutStep === 0 ? (
            <>
              <Button variant="ghost" onClick={() => setCheckoutOpen(false)}>
                Cancel
              </Button>
              <Button onClick={() => setCheckoutStep(1)}>Continue</Button>
            </>
          ) : (
            <>
              <Button variant="ghost" onClick={() => setCheckoutStep(0)}>
                Back
              </Button>
              <Button
                onClick={() => {
                  setBag({});
                  setCheckoutOpen(false);
                  toast({ title: "Tickets reserved!", description: "Confirmation simulated locally.", tone: "success" });
                }}
              >
                Confirm (€{subtotal})
              </Button>
            </>
          )
        }
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
          <Stepper
            activeStep={checkoutStep}
            steps={[
              { id: "details", title: "Attendee" },
              { id: "confirm", title: "Confirm" }
            ]}
          />
          {checkoutStep === 0 ? (
            <>
              <Field label="Name">
                {(props) => (
                  <Input
                    {...props}
                    value={attendeeName}
                    onChange={(e) => setAttendeeName(e.target.value)}
                    placeholder="Luka Gosseye"
                  />
                )}
              </Field>
              <Field label="Email">
                {(props) => (
                  <Input
                    {...props}
                    value={attendeeEmail}
                    onChange={(e) => setAttendeeEmail(e.target.value)}
                    placeholder="you@example.com"
                  />
                )}
              </Field>
              <RadioGroup
                label="Ticket delivery"
                value={delivery}
                onValueChange={setDelivery}
                options={[
                  { value: "wallet", label: "Apple / Google Wallet Pass" },
                  { value: "pdf", label: "PDF Ticket by Email" }
                ]}
              />
            </>
          ) : (
            <Alert
              tone="info"
              title="Demo reservation ready"
              description={`Reserving ${totalTickets} ticket(s) for ${attendeeName || "Guest"} (€${subtotal}). No real payment is processed.`}
            />
          )}
        </div>
      </Dialog>
    </>
  );
}

export function EventsApp() {
  return (
    <ToastProvider>
      <EventsInner />
    </ToastProvider>
  );
}
export default EventsApp;

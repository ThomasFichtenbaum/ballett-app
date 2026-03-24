import { useEffect, useState } from "react";
import { supabase } from "./lib/supabase";
import Auth from "./Auth";

export default function App() {
  const [session, setSession] = useState(null);
  const [loadingSession, setLoadingSession] = useState(true);

  const [locations, setLocations] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [dancers, setDancers] = useState([]);
  const [staff, setStaff] = useState([]);

  const [dataLoading, setDataLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function initSession() {
      const { data, error } = await supabase.auth.getSession();

      if (error) {
        console.error("Session-Fehler:", error);
      }

      setSession(data?.session ?? null);
      setLoadingSession(false);
    }

    initSession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession ?? null);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (session) {
      loadData();
    } else {
      setLocations([]);
      setTeachers([]);
      setDancers([]);
      setStaff([]);
    }
  }, [session]);

  async function loadData() {
    try {
      setDataLoading(true);
      setError("");

      const [
        { data: locationsData, error: locationsError },
        { data: teachersData, error: teachersError },
        { data: dancersData, error: dancersError },
        { data: staffData, error: staffError },
      ] = await Promise.all([
        supabase.from("locations").select("*").order("name"),
        supabase.from("teachers").select("*").order("last_name"),
        supabase.from("dancers").select("*").order("last_name"),
        supabase.from("staff_members").select("*").order("last_name"),
      ]);

      if (locationsError) throw locationsError;
      if (teachersError) throw teachersError;
      if (dancersError) throw dancersError;
      if (staffError) throw staffError;

      setLocations(locationsData || []);
      setTeachers(teachersData || []);
      setDancers(dancersData || []);
      setStaff(staffData || []);
    } catch (err) {
      console.error("Fehler beim Laden:", err);
      setError(err.message || "Unbekannter Fehler");
    } finally {
      setDataLoading(false);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
  }

  if (loadingSession) {
    return (
      <div style={pageStyle}>
        <div style={cardStyle}>Session wird geprüft ...</div>
      </div>
    );
  }

  if (!session) {
    return <Auth />;
  }

  return (
    <div style={pageStyle}>
      <div style={{ maxWidth: "1100px", margin: "0 auto" }}>
        <div
          style={{
            ...cardStyle,
            marginBottom: 20,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: 16,
          }}
        >
          <div>
            <h1 style={{ margin: 0, fontSize: 32, color: "#1f2a44" }}>
              Europaballett St. Pölten
            </h1>
            <p style={{ marginTop: 10, marginBottom: 0, color: "#5b6475" }}>
              Login-Test mit echten Supabase-Daten
            </p>
            <p style={{ marginTop: 8, marginBottom: 0, fontSize: 14 }}>
              <strong>Eingeloggt als:</strong> {session.user.email}
            </p>
          </div>

          <button onClick={handleLogout} style={buttonStyle}>
            Logout
          </button>
        </div>

        {dataLoading && <div style={cardStyle}>Daten werden geladen ...</div>}

        {error && (
          <div
            style={{
              ...cardStyle,
              background: "#fff1f1",
              border: "1px solid #f0b5b5",
              color: "#a61b1b",
              marginBottom: 20,
            }}
          >
            <strong>Fehler:</strong> {error}
          </div>
        )}

        {!dataLoading && !error && (
          <>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                gap: 16,
                marginBottom: 20,
              }}
            >
              <StatCard title="Räume" value={locations.length} />
              <StatCard title="Lehrer" value={teachers.length} />
              <StatCard title="Tänzer" value={dancers.length} />
              <StatCard title="Mitarbeiter" value={staff.length} />
            </div>

            <div
              style={{
                ...cardStyle,
                marginBottom: 20,
              }}
            >
              <h2 style={{ marginTop: 0 }}>Debug</h2>
              <div><strong>Session vorhanden:</strong> Ja</div>
              <div><strong>User ID:</strong> {session.user.id}</div>
              <div><strong>Locations:</strong> {locations.length}</div>
              <div><strong>Teachers:</strong> {teachers.length}</div>
              <div><strong>Dancers:</strong> {dancers.length}</div>
              <div><strong>Staff:</strong> {staff.length}</div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
                gap: 20,
              }}
            >
              <SectionCard title="Räume / Locations">
                {locations.length === 0 ? (
                  <div>Keine Räume gefunden.</div>
                ) : (
                  locations.map((item) => (
                    <ListRow
                      key={item.id}
                      title={item.name}
                      subtitle={item.location_type}
                    />
                  ))
                )}
              </SectionCard>

              <SectionCard title="Lehrer">
                {teachers.length === 0 ? (
                  <div>Keine Lehrer gefunden.</div>
                ) : (
                  teachers.map((item) => (
                    <ListRow
                      key={item.id}
                      title={`${item.first_name} ${item.last_name}`}
                      subtitle={`Kontingent: ${item.monthly_quota_hours} h`}
                    />
                  ))
                )}
              </SectionCard>

              <SectionCard title="Tänzer">
                {dancers.length === 0 ? (
                  <div>Keine Tänzer gefunden.</div>
                ) : (
                  dancers.map((item) => (
                    <ListRow
                      key={item.id}
                      title={`${item.first_name} ${item.last_name}`}
                      subtitle={item.stage_name || "Tänzer"}
                    />
                  ))
                )}
              </SectionCard>

              <SectionCard title="Mitarbeiter">
                {staff.length === 0 ? (
                  <div>Keine Mitarbeiter gefunden.</div>
                ) : (
                  staff.map((item) => (
                    <ListRow
                      key={item.id}
                      title={`${item.first_name} ${item.last_name}`}
                      subtitle={item.staff_type}
                    />
                  ))
                )}
              </SectionCard>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function StatCard({ title, value }) {
  return (
    <div style={cardStyle}>
      <div style={{ fontSize: 14, color: "#6b7280", marginBottom: 8 }}>
        {title}
      </div>
      <div style={{ fontSize: 32, fontWeight: 700, color: "#1f2a44" }}>
        {value}
      </div>
    </div>
  );
}

function SectionCard({ title, children }) {
  return (
    <div style={cardStyle}>
      <h2 style={{ marginTop: 0, marginBottom: 16, fontSize: 20, color: "#1f2a44" }}>
        {title}
      </h2>
      <div style={{ display: "grid", gap: 12 }}>{children}</div>
    </div>
  );
}

function ListRow({ title, subtitle }) {
  return (
    <div
      style={{
        border: "1px solid #edf0f5",
        borderRadius: 16,
        padding: "14px 16px",
        background: "#fafbfe",
      }}
    >
      <div style={{ fontWeight: 600, color: "#1f2a44", marginBottom: 4 }}>
        {title}
      </div>
      <div style={{ fontSize: 14, color: "#6b7280" }}>{subtitle}</div>
    </div>
  );
}

const pageStyle = {
  minHeight: "100vh",
  background: "#f6f7fb",
  padding: 20,
  fontFamily:
    "Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
};

const cardStyle = {
  background: "#ffffff",
  borderRadius: 24,
  padding: 24,
  boxShadow: "0 10px 30px rgba(0,0,0,0.06)",
};

const buttonStyle = {
  padding: "12px 16px",
  borderRadius: 12,
  border: "none",
  background: "#1f2a44",
  color: "#fff",
  cursor: "pointer",
};

import { useEffect, useMemo, useState, type FormEvent } from "react";
import "./ContentPage.css";

type Banner = {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  buttonText: string;
  buttonLink: string;
  status: "active" | "inactive";
  createdAt: string;
};

type Announcement = {
  id: string;
  message: string;
  status: "active" | "inactive";
};

type ContentBlock = {
  id: string;
  title: string;
  description: string;
  status: "active" | "inactive";
};

type ContentTab = "banners" | "announcements" | "collections";

const BANNER_KEY = "shopjoy-content-banners";
const ANNOUNCEMENT_KEY = "shopjoy-content-announcements";
const COLLECTION_KEY = "shopjoy-content-collections";

const readList = <T,>(key: string): T[] => {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(key) || "[]");
    return Array.isArray(value) ? (value as T[]) : [];
  } catch {
    return [];
  }
};

const createId = () =>
  `content-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

export default function ContentPage() {
  const [tab, setTab] = useState<ContentTab>("banners");
  const [banners, setBanners] = useState<Banner[]>(() =>
    readList<Banner>(BANNER_KEY)
  );
  const [announcements, setAnnouncements] = useState<Announcement[]>(() =>
    readList<Announcement>(ANNOUNCEMENT_KEY)
  );
  const [collections, setCollections] = useState<ContentBlock[]>(() =>
    readList<ContentBlock>(COLLECTION_KEY)
  );

  const [search, setSearch] = useState("");
  const [bannerFormOpen, setBannerFormOpen] = useState(false);
  const [announcementFormOpen, setAnnouncementFormOpen] = useState(false);
  const [collectionFormOpen, setCollectionFormOpen] = useState(false);
  const [editingBannerId, setEditingBannerId] = useState<string | null>(null);

  const [bannerForm, setBannerForm] = useState({
    title: "",
    subtitle: "",
    imageUrl: "",
    buttonText: "Explore now",
    buttonLink: "/",
    status: "active" as Banner["status"],
  });

  const [announcementForm, setAnnouncementForm] = useState({
    message: "",
    status: "active" as Announcement["status"],
  });

  const [collectionForm, setCollectionForm] = useState({
    title: "",
    description: "",
    status: "active" as ContentBlock["status"],
  });

  useEffect(() => {
    localStorage.setItem(BANNER_KEY, JSON.stringify(banners));
  }, [banners]);

  useEffect(() => {
    localStorage.setItem(ANNOUNCEMENT_KEY, JSON.stringify(announcements));
  }, [announcements]);

  useEffect(() => {
    localStorage.setItem(COLLECTION_KEY, JSON.stringify(collections));
  }, [collections]);

  const filteredBanners = useMemo(
    () =>
      banners.filter((item) =>
        `${item.title} ${item.subtitle}`.toLowerCase().includes(search.toLowerCase())
      ),
    [banners, search]
  );

  const filteredAnnouncements = useMemo(
    () =>
      announcements.filter((item) =>
        item.message.toLowerCase().includes(search.toLowerCase())
      ),
    [announcements, search]
  );

  const filteredCollections = useMemo(
    () =>
      collections.filter((item) =>
        `${item.title} ${item.description}`.toLowerCase().includes(search.toLowerCase())
      ),
    [collections, search]
  );

  const resetBannerForm = () => {
    setBannerForm({
      title: "",
      subtitle: "",
      imageUrl: "",
      buttonText: "Explore now",
      buttonLink: "/",
      status: "active",
    });
    setEditingBannerId(null);
    setBannerFormOpen(false);
  };

  const saveBanner = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const title = bannerForm.title.trim();
    const subtitle = bannerForm.subtitle.trim();
    const imageUrl = bannerForm.imageUrl.trim();
    const buttonText = bannerForm.buttonText.trim();
    const buttonLink = bannerForm.buttonLink.trim();

    if (!title || !imageUrl || !buttonText || !buttonLink) {
      window.alert("Please complete all required banner fields.");
      return;
    }

    try {
      const parsedUrl = new URL(imageUrl);
      if (!["http:", "https:"].includes(parsedUrl.protocol)) {
        window.alert("Please enter a valid HTTP or HTTPS image URL.");
        return;
      }
    } catch {
      window.alert("Please enter a valid image URL.");
      return;
    }

    if (editingBannerId) {
      setBanners((current) =>
        current.map((item) =>
          item.id === editingBannerId
            ? { ...item, title, subtitle, imageUrl, buttonText, buttonLink, status: bannerForm.status }
            : item
        )
      );
    } else {
      setBanners((current) => [
        {
          id: createId(),
          title,
          subtitle,
          imageUrl,
          buttonText,
          buttonLink,
          status: bannerForm.status,
          createdAt: new Date().toISOString(),
        },
        ...current,
      ]);
    }

    resetBannerForm();
  };

  const editBanner = (banner: Banner) => {
    setBannerForm({
      title: banner.title,
      subtitle: banner.subtitle,
      imageUrl: banner.imageUrl,
      buttonText: banner.buttonText,
      buttonLink: banner.buttonLink,
      status: banner.status,
    });
    setEditingBannerId(banner.id);
    setBannerFormOpen(true);
  };

  const deleteBanner = (id: string) => {
    if (window.confirm("Delete this banner?")) {
      setBanners((current) => current.filter((item) => item.id !== id));
    }
  };

  const toggleBanner = (id: string) => {
    setBanners((current) =>
      current.map((item) =>
        item.id === id
          ? { ...item, status: item.status === "active" ? "inactive" : "active" }
          : item
      )
    );
  };

  const saveAnnouncement = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const message = announcementForm.message.trim();

    if (!message) {
      window.alert("Please enter an announcement message.");
      return;
    }

    setAnnouncements((current) => [
      { id: createId(), message, status: announcementForm.status },
      ...current,
    ]);
    setAnnouncementForm({ message: "", status: "active" });
    setAnnouncementFormOpen(false);
  };

  const toggleAnnouncement = (id: string) => {
    setAnnouncements((current) =>
      current.map((item) =>
        item.id === id
          ? { ...item, status: item.status === "active" ? "inactive" : "active" }
          : item
      )
    );
  };

  const deleteAnnouncement = (id: string) => {
    if (window.confirm("Delete this announcement?")) {
      setAnnouncements((current) => current.filter((item) => item.id !== id));
    }
  };

  const saveCollection = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const title = collectionForm.title.trim();
    const description = collectionForm.description.trim();

    if (!title || !description) {
      window.alert("Please enter a title and description.");
      return;
    }

    setCollections((current) => [
      { id: createId(), title, description, status: collectionForm.status },
      ...current,
    ]);
    setCollectionForm({ title: "", description: "", status: "active" });
    setCollectionFormOpen(false);
  };

  const toggleCollection = (id: string) => {
    setCollections((current) =>
      current.map((item) =>
        item.id === id
          ? { ...item, status: item.status === "active" ? "inactive" : "active" }
          : item
      )
    );
  };

  const deleteCollection = (id: string) => {
    if (window.confirm("Delete this content block?")) {
      setCollections((current) => current.filter((item) => item.id !== id));
    }
  };

  const activeBanners = banners.filter((item) => item.status === "active").length;
  const activeAnnouncements = announcements.filter((item) => item.status === "active").length;
  const activeCollections = collections.filter((item) => item.status === "active").length;

  return (
    <main className="content-page">
      <header className="content-page-header">
        <div>
          <span className="content-eyebrow">SHOPJOY ADMIN STUDIO</span>
          <h1>Content & Experience</h1>
          <p>Manage the stories, campaigns and messages customers see in your store.</p>
        </div>
        <div className="content-header-mark">SJ</div>
      </header>

      <section className="content-stats">
        <article className="content-stat">
          <span>Total banners</span>
          <strong>{banners.length}</strong>
          <small>{activeBanners} active</small>
        </article>
        <article className="content-stat">
          <span>Announcements</span>
          <strong>{announcements.length}</strong>
          <small>{activeAnnouncements} active</small>
        </article>
        <article className="content-stat">
          <span>Content blocks</span>
          <strong>{collections.length}</strong>
          <small>{activeCollections} active</small>
        </article>
      </section>

      <section className="content-workspace">
        <div className="content-toolbar">
          <div className="content-tabs" role="tablist" aria-label="Content sections">
            <button className={tab === "banners" ? "selected" : ""} onClick={() => { setTab("banners"); setSearch(""); }}>
              Banners
            </button>
            <button className={tab === "announcements" ? "selected" : ""} onClick={() => { setTab("announcements"); setSearch(""); }}>
              Announcements
            </button>
            <button className={tab === "collections" ? "selected" : ""} onClick={() => { setTab("collections"); setSearch(""); }}>
              Featured content
            </button>
          </div>

          <input
            className="content-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search content..."
            aria-label="Search content"
          />
        </div>

        {tab === "banners" && (
          <section className="content-section">
            <div className="content-section-heading">
              <div>
                <h2>Homepage banners</h2>
                <p>Create and manage promotional hero banners.</p>
              </div>
              <button className="content-primary-button" onClick={() => { resetBannerForm(); setBannerFormOpen(true); }}>
                + Create banner
              </button>
            </div>

            {bannerFormOpen && (
              <form className="content-form" onSubmit={saveBanner}>
                <h3>{editingBannerId ? "Edit banner" : "Create a new banner"}</h3>
                <label>
                  Banner title *
                  <input required maxLength={90} value={bannerForm.title} onChange={(event) => setBannerForm({ ...bannerForm, title: event.target.value })} placeholder="Find your everyday joy." />
                </label>
                <label>
                  Subtitle
                  <textarea maxLength={240} value={bannerForm.subtitle} onChange={(event) => setBannerForm({ ...bannerForm, subtitle: event.target.value })} placeholder="A little description for your campaign." />
                </label>
                <label>
                  Image URL *
                  <input required type="url" value={bannerForm.imageUrl} onChange={(event) => setBannerForm({ ...bannerForm, imageUrl: event.target.value })} placeholder="https://example.com/banner.jpg" />
                </label>
                <div className="content-form-grid">
                  <label>
                    Button text *
                    <input required maxLength={32} value={bannerForm.buttonText} onChange={(event) => setBannerForm({ ...bannerForm, buttonText: event.target.value })} />
                  </label>
                  <label>
                    Button destination *
                    <input required value={bannerForm.buttonLink} onChange={(event) => setBannerForm({ ...bannerForm, buttonLink: event.target.value })} placeholder="/collections/summer" />
                  </label>
                </div>
                <label>
                  Status
                  <select value={bannerForm.status} onChange={(event) => setBannerForm({ ...bannerForm, status: event.target.value as Banner["status"] })}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </label>
                <div className="content-form-actions">
                  <button type="button" className="content-secondary-button" onClick={resetBannerForm}>Cancel</button>
                  <button type="submit" className="content-primary-button">{editingBannerId ? "Save changes" : "Create banner"}</button>
                </div>
              </form>
            )}

            <div className="content-banner-list">
              {filteredBanners.length === 0 ? (
                <div className="content-empty">
                  <span>✦</span>
                  <h3>No banners yet</h3>
                  <p>Create your first homepage banner to begin building your store experience.</p>
                </div>
              ) : filteredBanners.map((banner) => (
                <article className="content-banner-card" key={banner.id}>
                  <div className="content-banner-image">
                    <img src={banner.imageUrl} alt={banner.title} loading="lazy" />
                  </div>
                  <div className="content-banner-details">
                    <div className="content-card-title-row">
                      <h3>{banner.title}</h3>
                      <span className={`content-status ${banner.status}`}>{banner.status}</span>
                    </div>
                    <p>{banner.subtitle || "No subtitle added."}</p>
                    <small>Button: {banner.buttonText} · Destination: {banner.buttonLink}</small>
                    <div className="content-card-actions">
                      <button onClick={() => editBanner(banner)}>Edit</button>
                      <button onClick={() => toggleBanner(banner.id)}>{banner.status === "active" ? "Deactivate" : "Activate"}</button>
                      <button className="danger" onClick={() => deleteBanner(banner.id)}>Delete</button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {tab === "announcements" && (
          <section className="content-section">
            <div className="content-section-heading">
              <div>
                <h2>Announcement bar</h2>
                <p>Manage short messages for promotions and store updates.</p>
              </div>
              <button className="content-primary-button" onClick={() => setAnnouncementFormOpen((value) => !value)}>
                + Add announcement
              </button>
            </div>

            {announcementFormOpen && (
              <form className="content-form" onSubmit={saveAnnouncement}>
                <h3>New announcement</h3>
                <label>
                  Message *
                  <textarea required maxLength={180} value={announcementForm.message} onChange={(event) => setAnnouncementForm({ ...announcementForm, message: event.target.value })} placeholder="Discover something wonderful today." />
                </label>
                <label>
                  Status
                  <select value={announcementForm.status} onChange={(event) => setAnnouncementForm({ ...announcementForm, status: event.target.value as Announcement["status"] })}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </label>
                <div className="content-form-actions">
                  <button type="button" className="content-secondary-button" onClick={() => setAnnouncementFormOpen(false)}>Cancel</button>
                  <button type="submit" className="content-primary-button">Save announcement</button>
                </div>
              </form>
            )}

            <div className="content-list">
              {filteredAnnouncements.length === 0 ? (
                <div className="content-empty">
                  <span>✦</span>
                  <h3>No announcements yet</h3>
                  <p>Your announcement messages will appear here.</p>
                </div>
              ) : filteredAnnouncements.map((item) => (
                <article className="content-list-item" key={item.id}>
                  <div>
                    <p>{item.message}</p>
                    <span className={`content-status ${item.status}`}>{item.status}</span>
                  </div>
                  <div className="content-card-actions">
                    <button onClick={() => toggleAnnouncement(item.id)}>{item.status === "active" ? "Deactivate" : "Activate"}</button>
                    <button className="danger" onClick={() => deleteAnnouncement(item.id)}>Delete</button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {tab === "collections" && (
          <section className="content-section">
            <div className="content-section-heading">
              <div>
                <h2>Featured content</h2>
                <p>Prepare editorial sections and featured collection descriptions.</p>
              </div>
              <button className="content-primary-button" onClick={() => setCollectionFormOpen((value) => !value)}>
                + Add content block
              </button>
            </div>

            {collectionFormOpen && (
              <form className="content-form" onSubmit={saveCollection}>
                <h3>New featured content block</h3>
                <label>
                  Title *
                  <input required maxLength={90} value={collectionForm.title} onChange={(event) => setCollectionForm({ ...collectionForm, title: event.target.value })} placeholder="The Joy Edit" />
                </label>
                <label>
                  Description *
                  <textarea required maxLength={400} value={collectionForm.description} onChange={(event) => setCollectionForm({ ...collectionForm, description: event.target.value })} placeholder="Tell customers what makes this collection special." />
                </label>
                <label>
                  Status
                  <select value={collectionForm.status} onChange={(event) => setCollectionForm({ ...collectionForm, status: event.target.value as ContentBlock["status"] })}>
                    <option value="active">Active</option>
                    <option value="inactive">Inactive</option>
                  </select>
                </label>
                <div className="content-form-actions">
                  <button type="button" className="content-secondary-button" onClick={() => setCollectionFormOpen(false)}>Cancel</button>
                  <button type="submit" className="content-primary-button">Save content block</button>
                </div>
              </form>
            )}

            <div className="content-list">
              {filteredCollections.length === 0 ? (
                <div className="content-empty">
                  <span>✦</span>
                  <h3>No featured content yet</h3>
                  <p>Create an editorial block for a future homepage section.</p>
                </div>
              ) : filteredCollections.map((item) => (
                <article className="content-list-item" key={item.id}>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.description}</p>
                    <span className={`content-status ${item.status}`}>{item.status}</span>
                  </div>
                  <div className="content-card-actions">
                    <button onClick={() => toggleCollection(item.id)}>{item.status === "active" ? "Deactivate" : "Activate"}</button>
                    <button className="danger" onClick={() => deleteCollection(item.id)}>Delete</button>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </section>

      <p className="content-local-note">
        Development preview: content is currently saved in this browser only. It does not yet update the live storefront.
      </p>
    </main>
  );
}

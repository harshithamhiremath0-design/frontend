import { Mail, Phone, UserRound } from "lucide-react";
import { useAuth } from "../auth/AuthContext";

export default function ProfilePage() {
  const { user } = useAuth();

  return (
    <div className="page-stack">
      <section className="page-heading">
        <p className="eyebrow">YOUR ACCOUNT</p>
        <h1>Profile</h1>
        <p className="page-subtitle">The details connected to your account.</p>
      </section>
      <section className="content-card profile-card">
        <div className="profile-large-avatar">
          {user?.name.charAt(0).toUpperCase()}
        </div>
        <div className="profile-card-heading">
          <h2>{user?.name}</h2>
          <p>Your appointment account</p>
        </div>
        <div className="profile-fields">
          <div className="profile-field">
            <UserRound size={18} />
            <span><small>FULL NAME</small><strong>{user?.name}</strong></span>
          </div>
          <div className="profile-field">
            <Mail size={18} />
            <span><small>EMAIL ADDRESS</small><strong>{user?.email}</strong></span>
          </div>
          <div className="profile-field">
            <Phone size={18} />
            <span><small>PHONE</small><strong>{user?.phone || "Not provided"}</strong></span>
          </div>
        </div>
      </section>
    </div>
  );
}

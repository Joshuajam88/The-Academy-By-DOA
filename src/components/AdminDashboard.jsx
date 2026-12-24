
import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '../lib/supabase';
import {
    LayoutDashboard,
    Mail,
    Search,
    Bell,
    RefreshCw,
    LogOut,
    Menu,
    X,
    Users,
    GraduationCap,
    UserCheck,
    CalendarDays,
    ChevronRight,
    TrendingUp,
    Clock,
    ShieldCheck,
    BookOpen,
    Headphones,
    Images,
    Wallet,
    BarChart3,
    Settings,
    Globe,
    Megaphone,
} from 'lucide-react';
import './AdminDashboard.css';

const ADMIN_EMAIL = 'jj6787409@gmail.com';

const NAVIGATION = [
    { id: 'dashboard', label: 'Overview', icon: LayoutDashboard },
    { id: 'students', label: 'Students', icon: Users },
    { id: 'enrollments', label: 'Enrollments', icon: GraduationCap },
    { id: 'courses', label: 'Courses', icon: BookOpen },
    { id: 'materials', label: 'Audio library', icon: Headphones },
    { id: 'website', label: 'Website content', icon: Globe },
    { id: 'images', label: 'Image library', icon: Images },
    { id: 'updates', label: 'Academy updates', icon: Megaphone },
    { id: 'payments', label: 'Payments', icon: Wallet },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
];

const MONTHS = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

function initials(name = 'Admin') {
    return name.trim().split(/\s+/).slice(0, 2)
        .map((part) => part[0]?.toUpperCase() || '')
        .join('');
}

function formatDate(value) {
    if (!value) return '—';

    return new Date(value).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
}

function getProgramme(student) {
    return student.program || 'Unspecified';
}

function DonutChart({ data }) {
    const total = data.reduce((sum, item) => sum + item.value, 0);

    const colors = [
        '#f05b86',
        '#b83de5',
        '#3898f5',
        '#f5b82e',
        '#19b68a',
    ];

    let current = 0;

    const gradient = total
        ? data.map((item, index) => {
            const start = current;
            current += (item.value / total) * 100;

            return `${colors[index % colors.length]} ${start}% ${current}%`;
        }).join(', ')
        : '#30364d 0% 100%';

    return (
        <div className="dash-donut-layout">
            <div
                className="dash-donut"
                style={{ background: `conic-gradient(${gradient})` }}
            >
                <div className="dash-donut-hole">
                    <strong>{total}</strong>
                    <span>STUDENTS</span>
                </div>
            </div>

            <div className="dash-legend">
                {data.length ? data.map((item, index) => (
                    <div className="dash-legend-item" key={item.name}>
                        <span
                            className="dash-legend-dot"
                            style={{
                                background: colors[index % colors.length],
                            }}
                        />

                        <span className="dash-legend-name">
                            {item.name}
                        </span>

                        <strong>
                            {total
                                ? Math.round(item.value / total * 100)
                                : 0}%
                        </strong>
                    </div>
                )) : (
                    <p className="dash-empty">
                        No programme records yet.
                    </p>
                )}
            </div>
        </div>
    );
}

function BarChart({ data }) {
    const max = Math.max(
        ...data.map((item) => item.value),
        ...data.map((item) => item.previous),
        1
    );

    return (
        <div className="dash-bar-chart">
            <div className="dash-chart-legend">
                <span>
                    <i className="bar-legend-one" />
                    Registrations
                </span>

                <span>
                    <i className="bar-legend-two" />
                    Previous period
                </span>
            </div>

            <div className="dash-bar-plot">
                {[100, 75, 50, 25, 0].map((value) => (
                    <div className="dash-grid-line" key={value}>
                        <span>
                            {Math.round(max * value / 100)}
                        </span>
                        <div />
                    </div>
                ))}

                <div className="dash-bars">
                    {data.map((item) => (
                        <div className="dash-bar-group" key={item.month}>
                            <div className="dash-bar-pair">
                                <div
                                    className="dash-bar bar-primary"
                                    style={{
                                        height: `${Math.max(
                                            item.value / max * 100,
                                            item.value ? 3 : 0
                                        )}%`,
                                    }}
                                    title={`${item.value} registrations`}
                                />

                                <div
                                    className="dash-bar bar-secondary"
                                    style={{
                                        height: `${Math.max(
                                            item.previous / max * 100,
                                            item.previous ? 3 : 0
                                        )}%`,
                                    }}
                                    title={`${item.previous} previous registrations`}
                                />
                            </div>

                            <span>{item.month}</span>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}

function LineChart({ data }) {
    const width = 600;
    const height = 210;

    const max = Math.max(
        ...data.map((item) => item.value),
        ...data.map((item) => item.previous),
        1
    );

    const points = data.map((item, index) => {
        const x = 25 + (
            index / Math.max(data.length - 1, 1)
        ) * 550;

        const y = 175 - (item.value / max) * 145;

        return `${x},${y}`;
    }).join(' ');

    const previousPoints = data.map((item, index) => {
        const x = 25 + (
            index / Math.max(data.length - 1, 1)
        ) * 550;

        const y = 175 - (item.previous / max) * 145;

        return `${x},${y}`;
    }).join(' ');

    return (
        <div className="dash-line-chart">
            <div className="dash-chart-legend">
                <span>
                    <i className="line-legend-one" />
                    Current registrations
                </span>

                <span>
                    <i className="line-legend-two" />
                    Previous period
                </span>
            </div>

            <svg
                viewBox={`0 0 ${width} ${height}`}
                preserveAspectRatio="none"
                role="img"
                aria-label="Student registration trend line chart"
            >
                {[30, 66, 102, 138, 175].map((y) => (
                    <line
                        key={y}
                        x1="25"
                        y1={y}
                        x2="575"
                        y2={y}
                        className="dash-svg-grid"
                    />
                ))}

                <polyline
                    points={previousPoints}
                    className="dash-svg-line previous-line"
                />

                <polyline
                    points={points}
                    className="dash-svg-line current-line"
                />

                {data.map((item, index) => {
                    const x = 25 + (
                        index / Math.max(data.length - 1, 1)
                    ) * 550;

                    const y = 175 - (item.value / max) * 145;

                    return (
                        <circle
                            key={item.month}
                            cx={x}
                            cy={y}
                            r="3"
                            className="dash-svg-point"
                        />
                    );
                })}
            </svg>

            <div className="dash-line-labels">
                {data.map((item) => (
                    <span key={item.month}>{item.month}</span>
                ))}
            </div>
        </div>
    );
}

function ProgressBars({ data }) {
    const total = data.reduce(
        (sum, item) => sum + item.value,
        0
    );

    return (
        <div className="dash-progress-list">
            {data.length ? data.slice(0, 4).map((item, index) => {
                const percentage = total
                    ? Math.round(item.value / total * 100)
                    : 0;

                return (
                    <div className="dash-progress-item" key={item.name}>
                        <div className="dash-progress-heading">
                            <span>{item.name}</span>
                            <strong>{percentage}%</strong>
                        </div>

                        <div className="dash-progress-track">
                            <div
                                className={`dash-progress-fill progress-${index + 1}`}
                                style={{ width: `${percentage}%` }}
                            />
                        </div>
                    </div>
                );
            }) : (
                <p className="dash-empty">
                    Programme data will appear here.
                </p>
            )}
        </div>
    );
}

export default function AdminDashboard() {
    const [user, setUser] = useState(null);
    const [students, setStudents] = useState([]);
    const [courses, setCourses] = useState([]);
    const [courseLoading, setCourseLoading] = useState(false);
    const [showCourseForm, setShowCourseForm] = useState(false);
    const [editingCourse, setEditingCourse] = useState(null);

    const [courseForm, setCourseForm] = useState({
        title: '',
        description: '',
        thumbnail_url: '',
        instructor_name: '',
        is_published: false,
    });
    const [enrollments, setEnrollments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);
    const [activeTab, setActiveTab] = useState('dashboard');
    const [mobileMenu, setMobileMenu] = useState(false);
    const [search, setSearch] = useState('');
    const [notificationsOpen, setNotificationsOpen] = useState(false);
    const [error, setError] = useState('');

    const loadStudents = useCallback(async (showRefresh = false) => {
        if (!supabase) {
            setError('Supabase is not configured.');
            setLoading(false);
            return;
        }

        if (showRefresh) setRefreshing(true);

        const { data, error: fetchError } = await supabase
            .from('students')
            .select('*')
            .order('created_at', { ascending: false });

        if (fetchError) {
            setError(fetchError.message);
        } else {
            setStudents(data || []);
            setError('');
        }

        setLoading(false);
        setRefreshing(false);
    }, []);

    const loadCourses = useCallback(async () => {
        if (!supabase) return;

        setCourseLoading(true);

        const { data, error: fetchError } = await supabase
            .from('courses')
            .select('*')
            .order('created_at', { ascending: false });

        if (fetchError) {
            setError(`Could not load courses: ${fetchError.message}`);
        } else {
            setCourses(data || []);
        }

        setCourseLoading(false);
    }, []);

    const resetCourseForm = () => {
        setCourseForm({
            title: '',
            description: '',
            thumbnail_url: '',
            instructor_name: '',
            is_published: false,
        });

        setEditingCourse(null);
        setShowCourseForm(false);
    };

    const handleCourseSubmit = async (e) => {
        e.preventDefault();

        if (!courseForm.title.trim()) {
            setError('Please enter a course title.');
            return;
        }

        if (!supabase) return;

        setCourseLoading(true);
        setError('');

        const courseData = {
            title: courseForm.title.trim(),
            description: courseForm.description.trim(),
            thumbnail_url: courseForm.thumbnail_url.trim(),
            instructor_name: courseForm.instructor_name.trim(),
            is_published: courseForm.is_published,
            updated_at: new Date().toISOString(),
        };

        const { error: saveError } = editingCourse
            ? await supabase
                .from('courses')
                .update(courseData)
                .eq('id', editingCourse.id)
            : await supabase
                .from('courses')
                .insert([courseData]);

        if (saveError) {
            setError(`Could not save course: ${saveError.message}`);
            setCourseLoading(false);
            return;
        }

        await loadCourses();
        resetCourseForm();
        setCourseLoading(false);
    };

    const handleEditCourse = (course) => {
        setEditingCourse(course);

        setCourseForm({
            title: course.title || '',
            description: course.description || '',
            thumbnail_url: course.thumbnail_url || '',
            instructor_name: course.instructor_name || '',
            is_published: course.is_published || false,
        });

        setShowCourseForm(true);
    };

    const handleDeleteCourse = async (courseId) => {
        const confirmed = window.confirm(
            'Are you sure you want to delete this course?'
        );

        if (!confirmed || !supabase) return;

        setCourseLoading(true);
        setError('');

        const { error: deleteError } = await supabase
            .from('courses')
            .delete()
            .eq('id', courseId);

        if (deleteError) {
            setError(`Could not delete course: ${deleteError.message}`);
        } else {
            await loadCourses();
        }

        setCourseLoading(false);
    };

    const handleToggleCoursePublish = async (course) => {
        if (!supabase) return;

        setCourseLoading(true);
        setError('');

        const { error: publishError } = await supabase
            .from('courses')
            .update({
                is_published: !course.is_published,
                updated_at: new Date().toISOString(),
            })
            .eq('id', course.id);

        if (publishError) {
            setError(`Could not update course: ${publishError.message}`);
        } else {
            await loadCourses();
        }

        setCourseLoading(false);
    };

    const loadEnrollments = useCallback(async (showRefresh = false) => {
        if (!supabase) {
            setError('Supabase is not configured.');
            setLoading(false);
            return;
        }

        if (showRefresh) setRefreshing(true);

        const { data, error: fetchError } = await supabase
            .from('enrollments')
            .select('*')
            .order('created_at', { ascending: false });

        if (fetchError) {
            setError(`Could not load enrollments: ${fetchError.message}`);
        } else {
            setEnrollments(data || []);
        }

        setLoading(false);
        setRefreshing(false);
    }, []);

    useEffect(() => {
        let mounted = true;

        async function checkAdmin() {
            if (!supabase) {
                setLoading(false);
                setError('Supabase is not configured.');
                return;
            }

            const { data, error: authError } = await supabase.auth.getUser();

            if (!mounted) return;

            if (authError) {
                setError(authError.message);
                setLoading(false);
                return;
            }

            const currentUser = data?.user;

            if (
                !currentUser ||
                currentUser.email?.toLowerCase() !== ADMIN_EMAIL.toLowerCase()
            ) {
                setUser(null);
                setLoading(false);
                return;
            }

            setUser(currentUser);

            await Promise.all([
                loadStudents(),
                loadEnrollments(),
                loadCourses(),
            ]);
        }

        checkAdmin();

        const { data: authListener } = supabase?.auth.onAuthStateChange(
            (_event, session) => {
                if (!mounted) return;

                const currentUser = session?.user || null;

                if (
                    currentUser?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase()
                ) {
                    setUser(currentUser);

                    loadStudents();
                    loadEnrollments();
                    loadCourses();
                } else {
                    setUser(null);
                    setLoading(false);
                }
            }
        ) || { data: { subscription: null } };

        return () => {
            mounted = false;
            authListener?.subscription?.unsubscribe();
        };
    }, [loadStudents, loadEnrollments, loadCourses]);

    useEffect(() => {
        if (!user || !supabase) return;

        const channel = supabase
            .channel('doa-admin-student-live-chart')
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'students',
                },
                () => loadStudents()
            )
            .on(
                'postgres_changes',
                {
                    event: '*',
                    schema: 'public',
                    table: 'enrollments',
                },
                () => loadEnrollments()
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [user, loadStudents, loadEnrollments]);

    const handleGoogleSignIn = async () => {
        if (!supabase) {
            setError('Supabase is not configured.');
            return;
        }

        setError('');

        const { error: signInError } = await supabase.auth.signInWithOAuth({
            provider: 'google',
            options: {
                redirectTo: `${window.location.origin}/admin`,
                queryParams: {
                    prompt: 'select_account',
                },
            },
        });

        if (signInError) {
            setError(signInError.message);
        }
    };

    const handleSignOut = async () => {
        if (!supabase) return;

        const { error: signOutError } = await supabase.auth.signOut();

        if (signOutError) {
            setError(signOutError.message);
            return;
        }

        setUser(null);
    };

    const filteredStudents = useMemo(() => {
        const term = search.trim().toLowerCase();

        if (!term) return students;

        return students.filter((student) =>
            [
                student.full_name,
                student.email,
                student.phone,
                student.program,
                student.education,
            ].some((value) =>
                String(value || '').toLowerCase().includes(term)
            )
        );
    }, [students, search]);

    const filteredEnrollments = useMemo(() => {
        const term = search.trim().toLowerCase();

        if (!term) return enrollments;

        return enrollments.filter((enrollment) =>
            [
                enrollment.full_name,
                enrollment.email,
                enrollment.phone,
                enrollment.program,
                enrollment.education,
                enrollment.status,
            ].some((value) =>
                String(value || '').toLowerCase().includes(term)
            )
        );
    }, [enrollments, search]);

    const programmeData = useMemo(() => {
        const counts = {};

        students.forEach((student) => {
            const programme = getProgramme(student);
            counts[programme] = (counts[programme] || 0) + 1;
        });

        return Object.entries(counts)
            .map(([name, value]) => ({ name, value }))
            .sort((a, b) => b.value - a.value);
    }, [students]);

    const monthlyData = useMemo(() => {
        const now = new Date();

        return Array.from({ length: 6 }, (_, index) => {
            const monthDate = new Date(
                now.getFullYear(),
                now.getMonth() - 5 + index,
                1
            );

            const previousDate = new Date(
                monthDate.getFullYear(),
                monthDate.getMonth() - 6,
                1
            );

            const nextDate = new Date(
                monthDate.getFullYear(),
                monthDate.getMonth() + 1,
                1
            );

            const previousNextDate = new Date(
                previousDate.getFullYear(),
                previousDate.getMonth() + 1,
                1
            );

            const value = students.filter((student) => {
                const date = new Date(student.created_at);
                return date >= monthDate && date < nextDate;
            }).length;

            const previous = students.filter((student) => {
                const date = new Date(student.created_at);
                return date >= previousDate && date < previousNextDate;
            }).length;

            return {
                month: MONTHS[monthDate.getMonth()],
                value,
                previous,
            };
        });
    }, [students]);

    const currentMonth = new Date();

    const monthStart = new Date(
        currentMonth.getFullYear(),
        currentMonth.getMonth(),
        1
    );

    const monthlyRegistrations = students.filter((student) =>
        new Date(student.created_at) >= monthStart
    ).length;

    const activeStudents = students.filter((student) => {
        const created = new Date(student.created_at);
        const days = (Date.now() - created.getTime()) / 86400000;

        return days >= 0 && days <= 30;
    }).length;

    const notifications = students.slice(0, 5);

    const pageTitle = NAVIGATION.find(
        (item) => item.id === activeTab
    )?.label || 'Overview';

    if (loading) {
        return (
            <div className="dash-loading">
                <div className="dash-spinner" />
                <p>Preparing your DOA Academy dashboard...</p>
            </div>
        );
    }

    if (!user) {
        return (
            <div className="dash-login-screen">
                <div className="dash-login-card">
                    <div className="dash-logo">DOA</div>

                    <span>THE ACADEMY BY DOA</span>

                    <h1>Admin Dashboard</h1>

                    <p>
                        Sign in with your authorised administrator
                        Google account.
                    </p>

                    {error && (
                        <div className="dash-error">{error}</div>
                    )}

                    <button onClick={handleGoogleSignIn}>
                        Continue with Google
                    </button>

                    <a href="/">
                        Return to academy website
                    </a>
                </div>
            </div>
        );
    }

    return (
        <div className="dash-app">
            {mobileMenu && (
                <button
                    className="dash-backdrop"
                    onClick={() => setMobileMenu(false)}
                    aria-label="Close navigation"
                />
            )}

            <aside className={`dash-sidebar ${mobileMenu ? 'dash-sidebar-open' : ''}`}>
                <div className="dash-brand">
                    <div className="dash-logo">DOA</div>

                    <div>
                        <strong>DOA ACADEMY</strong>
                        <span>ADMIN WORKSPACE</span>
                    </div>

                    <button
                        className="dash-close-menu"
                        onClick={() => setMobileMenu(false)}
                        aria-label="Close menu"
                    >
                        <X size={20} />
                    </button>
                </div>

                <div className="dash-profile">
                    <div className="dash-profile-avatar">
                        {initials(
                            user.user_metadata?.full_name || user.email
                        )}
                    </div>

                    <strong>
                        {user.user_metadata?.full_name || 'Administrator'}
                    </strong>

                    <span>{user.email}</span>
                </div>

                <span className="dash-sidebar-label">
                    MAIN MENU
                </span>

                <nav>
                    {NAVIGATION.map((item) => {
                        const Icon = item.icon;

                        return (
                            <button
                                key={item.id}
                                className={`dash-nav-link ${activeTab === item.id ? 'active' : ''}`}
                                onClick={() => {
                                    setActiveTab(item.id);
                                    setMobileMenu(false);
                                }}
                            >
                                <Icon size={18} />

                                <span>{item.label}</span>

                                {activeTab === item.id && (
                                    <ChevronRight size={15} />
                                )}
                            </button>
                        );
                    })}
                </nav>

                <div className="dash-sidebar-bottom">
                    <ShieldCheck size={19} />

                    <span>
                        Protected administrator workspace
                    </span>

                    <button onClick={handleSignOut}>
                        <LogOut size={17} />
                        Sign out
                    </button>
                </div>
            </aside>

            <main className="dash-main">
                <header className="dash-topbar">
                    <div className="dash-topbar-left">
                        <button
                            className="dash-mobile-menu"
                            onClick={() => setMobileMenu(true)}
                            aria-label="Open menu"
                        >
                            <Menu size={21} />
                        </button>

                        <div>
                            <span>THE ACADEMY BY DOA</span>
                            <h1>{pageTitle}</h1>
                        </div>
                    </div>

                    <div className="dash-topbar-actions">
                        <label className="dash-top-search">
                            <Search size={17} />

                            <input
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Search students..."
                            />
                        </label>

                        <div className="dash-notification-wrap">
                            <button
                                className="dash-notification-button"
                                onClick={() =>
                                    setNotificationsOpen(!notificationsOpen)
                                }
                                aria-label="Notifications"
                            >
                                <Bell size={19} />

                                {notifications.length > 0 && <i />}
                            </button>

                            {notificationsOpen && (
                                <div className="dash-notification-panel">
                                    <h3>Recent registrations</h3>

                                    {notifications.length
                                        ? notifications.map((student) => (
                                            <div key={student.id}>
                                                <strong>
                                                    {student.full_name || 'New student'}
                                                </strong>

                                                <span>
                                                    {formatDate(student.created_at)}
                                                </span>
                                            </div>
                                        ))
                                        : <p>No notifications yet.</p>}
                                </div>
                            )}
                        </div>

                        <button
                            className="dash-refresh-button"
                            onClick={async () => {
                                setRefreshing(true);
                                await Promise.all([
                                    loadStudents(),
                                    loadEnrollments(),
                                    loadCourses(),
                                ]);
                                setRefreshing(false);
                            }}
                            disabled={refreshing}
                            title="Refresh dashboard"
                        >
                            <RefreshCw
                                size={18}
                                className={refreshing ? 'dash-spinning' : ''}
                            />
                        </button>
                    </div>
                </header>

                <div className="dash-content">
                    {error && (
                        <div className="dash-error">{error}</div>
                    )}

                    {activeTab === 'dashboard' && (
                        <>
                            <section className="dash-welcome">
                                <div>
                                    <span>WELCOME BACK, ADMINISTRATOR</span>

                                    <h2>
                                        Grow the Mind.<br />
                                        Build the Future.
                                    </h2>

                                    <p>
                                        Your academy activity, student registrations
                                        and programme statistics at a glance.
                                    </p>
                                </div>

                                <GraduationCap size={100} />
                            </section>

                            <section className="dash-stat-grid">
                                <article className="dash-stat-card stat-pink">
                                    <div className="dash-stat-top">
                                        <span>TOTAL STUDENTS</span>
                                        <Users size={21} />
                                    </div>

                                    <strong>
                                        {students.length.toLocaleString()}
                                    </strong>

                                    <small>All student records</small>
                                </article>

                                <article className="dash-stat-card stat-purple">
                                    <div className="dash-stat-top">
                                        <span>MONTHLY REGISTRATIONS</span>
                                        <TrendingUp size={21} />
                                    </div>

                                    <strong>
                                        {monthlyRegistrations.toLocaleString()}
                                    </strong>

                                    <small>Registrations this month</small>
                                </article>

                                <article className="dash-stat-card stat-blue">
                                    <div className="dash-stat-top">
                                        <span>RECENT STUDENTS</span>
                                        <UserCheck size={21} />
                                    </div>

                                    <strong>
                                        {activeStudents.toLocaleString()}
                                    </strong>

                                    <small>Registered in the last 30 days</small>
                                </article>
                            </section>

                            <section className="dash-chart-grid">
                                <article className="dash-panel dash-donut-panel">
                                    <div className="dash-panel-heading">
                                        <div>
                                            <span>STUDENT ANALYTICS</span>
                                            <h3>Programme distribution</h3>
                                        </div>
                                    </div>

                                    <DonutChart data={programmeData} />
                                </article>

                                <article className="dash-panel dash-bar-panel">
                                    <div className="dash-panel-heading">
                                        <div>
                                            <span>REGISTRATION ACTIVITY</span>
                                            <h3>Monthly registrations</h3>
                                        </div>

                                        <CalendarDays size={19} />
                                    </div>

                                    <BarChart data={monthlyData} />
                                </article>
                            </section>

                            <section className="dash-lower-grid">
                                <article className="dash-panel dash-line-panel">
                                    <div className="dash-panel-heading">
                                        <div>
                                            <span>PERFORMANCE OVERVIEW</span>
                                            <h3>Registration trends</h3>
                                        </div>

                                        <TrendingUp size={19} />
                                    </div>

                                    <LineChart data={monthlyData} />
                                </article>

                                <article className="dash-panel dash-progress-panel">
                                    <div className="dash-panel-heading">
                                        <div>
                                            <span>ACADEMY PROGRAMMES</span>
                                            <h3>Student distribution</h3>
                                        </div>
                                    </div>

                                    <ProgressBars data={programmeData} />

                                    <div className="dash-total-note">
                                        <Users size={16} />
                                        {students.length} student records counted
                                    </div>
                                </article>
                            </section>

                            <footer className="dash-footer">
                                <span>THE ACADEMY BY DOA</span>

                                <span>
                                    Grow the Mind. Build the Future.
                                </span>

                                <span>
                                    <Clock size={13} />
                                    Live dashboard
                                </span>
                            </footer>
                        </>
                    )}

                    {(activeTab === 'students' || activeTab === 'enrollments') && (
                        <section className="dash-panel dash-table-panel">
                            <div className="dash-panel-heading">
                                <div>
                                    <span>ACADEMY DATABASE</span>

                                    <h3>
                                        {activeTab === 'students'
                                            ? 'Student records'
                                            : 'Student enrollments'}
                                    </h3>
                                </div>

                                <strong>
                                    -{activeTab === 'students'
                                        ? filteredStudents.length
                                        : filteredEnrollments.length} records
                                </strong>
                            </div>

                            <div className="dash-table-scroll">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Student</th>
                                            <th>Email</th>
                                            <th>Phone</th>
                                            <th>Programme</th>
                                            <th>Registration date</th>
                                        </tr>
                                    </thead>

                                    <tbody>
                                        {(activeTab === 'students'
                                            ? filteredStudents
                                            : filteredEnrollments
                                        ).map((student) => (
                                            <tr key={student.id}>
                                                <td>{student.full_name || '—'}</td>
                                                <td>{student.email || '—'}</td>
                                                <td>{student.phone || '—'}</td>
                                                <td>{getProgramme(student)}</td>
                                                <td>{formatDate(student.created_at)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>

                                {!(activeTab === 'students'
                                    ? filteredStudents.length
                                    : filteredEnrollments.length) && (
                                        <p className="dash-empty">
                                            No student records match your search.
                                        </p>
                                    )}
                            </div>
                        </section>
                    )}

                    {activeTab === 'courses' && (
                        <section className="dash-panel dash-search-panel">
                            <div className="course-header">
                                <div>
                                    <span>ACADEMY LEARNING</span>
                                    <h3>Course Management</h3>
                                    <p>Create, edit and manage your academy courses.</p>
                                </div>

                                <button
                                    className="course-add-btn"
                                    onClick={() => {
                                        setEditingCourse(null);
                                        setCourseForm({
                                            title: '',
                                            description: '',
                                            thumbnail_url: '',
                                            instructor_name: '',
                                            is_published: false,
                                        });
                                        setShowCourseForm(true);
                                    }}
                                >
                                    + Add Course
                                </button>
                            </div>

                            {showCourseForm && (
                                <form
                                    className="course-form"
                                    onSubmit={handleCourseSubmit}
                                >
                                    <h4>
                                        {editingCourse ? 'Edit Course' : 'Create New Course'}
                                    </h4>

                                    <label>Course Title *</label>
                                    <input
                                        type="text"
                                        value={courseForm.title}
                                        onChange={(e) =>
                                            setCourseForm({
                                                ...courseForm,
                                                title: e.target.value,
                                            })
                                        }
                                        placeholder="Enter course title"
                                        required
                                    />

                                    <label>Course Description</label>
                                    <textarea
                                        value={courseForm.description}
                                        onChange={(e) =>
                                            setCourseForm({
                                                ...courseForm,
                                                description: e.target.value,
                                            })
                                        }
                                        placeholder="Describe what students will learn"
                                        rows="4"
                                    />

                                    <label>Thumbnail Image URL</label>
                                    <input
                                        type="url"
                                        value={courseForm.thumbnail_url}
                                        onChange={(e) =>
                                            setCourseForm({
                                                ...courseForm,
                                                thumbnail_url: e.target.value,
                                            })
                                        }
                                        placeholder="https://example.com/course-image.jpg"
                                    />

                                    <label>Instructor Name</label>
                                    <input
                                        type="text"
                                        value={courseForm.instructor_name}
                                        onChange={(e) =>
                                            setCourseForm({
                                                ...courseForm,
                                                instructor_name: e.target.value,
                                            })
                                        }
                                        placeholder="Enter instructor name"
                                    />

                                    <label className="course-publish-option">
                                        <input
                                            type="checkbox"
                                            checked={courseForm.is_published}
                                            onChange={(e) =>
                                                setCourseForm({
                                                    ...courseForm,
                                                    is_published: e.target.checked,
                                                })
                                            }
                                        />
                                        Publish this course immediately
                                    </label>

                                    <div className="course-form-actions">
                                        <button
                                            type="submit"
                                            disabled={courseLoading}
                                        >
                                            {courseLoading
                                                ? 'Saving...'
                                                : editingCourse
                                                    ? 'Update Course'
                                                    : 'Save Course'}
                                        </button>

                                        <button
                                            type="button"
                                            onClick={resetCourseForm}
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                </form>
                            )}

                            <div className="course-list-heading">
                                <h4>All Courses</h4>
                                <span>{courses.length} course(s)</span>
                            </div>

                            {courseLoading && courses.length === 0 ? (
                                <p className="dash-empty">Loading courses...</p>
                            ) : courses.length === 0 ? (
                                <p className="dash-empty">
                                    No courses have been created yet. Select Add Course to get started.
                                </p>
                            ) : (
                                <div className="course-grid">
                                    {courses.map((course) => (
                                        <article className="course-card" key={course.id}>
                                            {course.thumbnail_url ? (
                                                <img
                                                    src={course.thumbnail_url}
                                                    alt={course.title}
                                                    className="course-thumbnail"
                                                />
                                            ) : (
                                                <div className="course-thumbnail-placeholder">
                                                    <BookOpen size={32} />
                                                </div>
                                            )}

                                            <div className="course-card-content">
                                                <div className="course-card-top">
                                                    <span
                                                        className={
                                                            course.is_published
                                                                ? 'course-status published'
                                                                : 'course-status draft'
                                                        }
                                                    >
                                                        {course.is_published
                                                            ? 'Published'
                                                            : 'Draft'}
                                                    </span>
                                                </div>

                                                <h4>{course.title}</h4>

                                                <p>
                                                    {course.description ||
                                                        'No course description added.'}
                                                </p>

                                                <small>
                                                    Instructor: {course.instructor_name || 'Not assigned'}
                                                </small>

                                                <div className="course-card-actions">
                                                    <button
                                                        type="button"
                                                        onClick={() => handleEditCourse(course)}
                                                    >
                                                        Edit
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            handleToggleCoursePublish(course)
                                                        }
                                                    >
                                                        {course.is_published
                                                            ? 'Unpublish'
                                                            : 'Publish'}
                                                    </button>

                                                    <button
                                                        type="button"
                                                        className="course-delete-btn"
                                                        onClick={() =>
                                                            handleDeleteCourse(course.id)
                                                        }
                                                    >
                                                        Delete
                                                    </button>
                                                </div>
                                            </div>
                                        </article>
                                    ))}
                                </div>
                            )}
                        </section>
                    )}

                    {activeTab === 'materials' && (
                        <section className="dash-panel dash-search-panel">
                            <span>LEARNING RESOURCES</span>
                            <h3>Audio library</h3>
                            <p className="dash-empty">
                                The audio library interface has not yet
                                been connected to this dashboard.
                            </p>
                        </section>
                    )}

                    {activeTab === 'website' && (
                        <section className="dash-panel dash-search-panel">
                            <span>WEBSITE MANAGEMENT</span>
                            <h3>Website content</h3>
                            <p className="dash-empty">
                                Website content management has not yet
                                been connected to this dashboard.
                            </p>
                        </section>
                    )}

                    {activeTab === 'images' && (
                        <section className="dash-panel dash-search-panel">
                            <span>MEDIA MANAGEMENT</span>
                            <h3>Image library</h3>
                            <p className="dash-empty">
                                Image management has not yet been
                                connected to this dashboard.
                            </p>
                        </section>
                    )}

                    {activeTab === 'updates' && (
                        <section className="dash-panel dash-search-panel">
                            <span>ACADEMY COMMUNICATION</span>
                            <h3>Academy updates</h3>
                            <p className="dash-empty">
                                Academy updates management has not yet
                                been connected to this dashboard.
                            </p>
                        </section>
                    )}

                    {activeTab === 'payments' && (
                        <section className="dash-panel dash-search-panel">
                            <span>FINANCIAL RECORDS</span>
                            <h3>Payments</h3>
                            <p className="dash-empty">
                                Payment management has not yet been
                                connected to this dashboard.
                            </p>
                        </section>
                    )}

                    {activeTab === 'reports' && (
                        <section className="dash-panel dash-search-panel">
                            <span>ACADEMY ANALYTICS</span>
                            <h3>Reports</h3>
                            <p className="dash-empty">
                                Reports management has not yet been
                                connected to this dashboard.
                            </p>
                        </section>
                    )}

                    {activeTab === 'settings' && (
                        <section className="dash-panel dash-search-panel">
                            <span>ACCOUNT MANAGEMENT</span>
                            <h3>Settings</h3>
                            <p className="dash-empty">
                                Dashboard settings have not yet been
                                connected to this section.
                            </p>
                        </section>
                    )}
                </div>
            </main>
        </div>
    );
}

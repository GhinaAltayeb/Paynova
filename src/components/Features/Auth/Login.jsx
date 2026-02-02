
import React, { useEffect, useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router';

import { login, resendCode, verifyCode } from '@/lib/Auth';
import { useUser } from '@/UseContext/User';
import { useTwoFactor } from '@/UseContext/TwoFactorContext';
// import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import Button from 'react-bootstrap/Button';
import Form from 'react-bootstrap/Form';
import { IoFingerPrint } from "react-icons/io5";
import { LuAlarmClock } from "react-icons/lu";

import Alert from 'react-bootstrap/Alert';
import OtpInput from 'react-otp-input';

import "./Login.css"
import { handleAxiosError } from '@/util/handleAxiosError';
export default function Login() {
    const navigate = useNavigate();
    const [form, setForm] = useState({ email: "", password: "" });
    const [otp, setOtp] = useState('');

    const [loading, setLoading] = useState(false);
    const [loading2, setLoading2] = useState(false);
    const [error, setError] = useState("");

    const { setUser, setToken, setRole, role , setAccounts, setAccountNum, setAccountID, setAccountName } = useUser();
    const {
        step,
        email,
        countdown,
        resendAvailable,
        setStep,
        setEmail,
        startCountdown
    } = useTwoFactor();

    const [isAuthorized, setIsAuthorized] = useState(false)
    const [isInitiliaze, setIsInitiliaze] = useState(true)

    // Check if already logged in 
    useEffect(() => {
        const token = sessionStorage.getItem("token");
        const user = sessionStorage.getItem("user");
        if (token && user) {
            setIsAuthorized(true)
        }

        setIsInitiliaze(false)
    }, [])


    // input change
    const handleChange = (e) => {
        setForm({ ...form, [e.target.name]: e.target.value })
    }

    // login handling
    const handleLogin = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError("")

        try {
            // await token.get("/sanctum/csrf-cookie");
            const response = await login(form)
            console.log(response.data)
            console.log(response.data.success)
            if (response.data.success) {
                setEmail(response.data.data.email);
                setStep('2fa');
                startCountdown(5);
            }
        }
        catch (err) {
            setError(handleAxiosError(err))
        }
        finally {
            setLoading(false);
            setOtp("")
        }
    }

    // request sending otp
    const sendVerificationCode = async (userEmail) => {
        try {
            const response = await resendCode(userEmail)
            console.log(response.data)

            if (response.data.success) {
                startCountdown(5)
                alert('تم إرسال كود التحقق إلى بريدك الإلكتروني')
            }

        } catch (err) {
            setError(handleAxiosError(err))
        }
    }

    // verify otp code
    const handleVerifyCode = async (e) => {
        e.preventDefault()
        setLoading(true)
        setError("")

        try {
            const response = await verifyCode(email , otp)
            console.log(response.data)
            // console.log(response.data.data.accounts[0].account_number)
            if (response.data.success) {
                const { token, user , role } = response.data.data;
                const accountsList = response.data.data.accounts

                sessionStorage.setItem("token", token);
                sessionStorage.setItem("role", role);
                sessionStorage.setItem("user", JSON.stringify(user));
                sessionStorage.setItem("accounts", JSON.stringify(accountsList));
                accountsList[0]? sessionStorage.setItem("current_account", JSON.stringify(accountsList[0]?.id || "")) : ""

                setUser(user);
                setToken(token);
                setRole(role);
                setAccounts(accountsList);
                setAccountNum(() => {
                    const main = accountsList[0];
                    return main?.account_number || "";
                })
                setAccountID(() => {
                    const main = accountsList[0];
                    return main?.id || "";
                })
                setAccountName(() => {
                    const main = accountsList[0];
                    return main?.name || "";
                })
                setIsAuthorized(true);
                setStep('login');
            }
        }
        catch (err) {
            setError(handleAxiosError(err))
        }
        finally {
            setLoading(false);
        }
    }

    // resend OTP code
    const handleResendCode = async () => {
        setLoading2(true);
        await sendVerificationCode(email);
        setLoading2(false);
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins}:${secs.toString().padStart(2, '0')}`;
    };

    // login using finger print 
    const handleFingerprintLogin = () => {
        console.log("🔐 Fingerprint login clicked");
        // Later: WebAuthn API or Face/Fingerprint login logic here
    };


    if (isInitiliaze) return (
        <div></div>
    )

    if (isAuthorized) {
        // setTimeout(() => {
            role !=='claient' ? navigate('/dashboard', { replace: true }) : navigate('/', { replace: true })
        // },0);
    }

    return (
        <div className='login bg-linear-to-b from-[#1F1E50] to-[#6992F0]'>
            <div className='container flex items-center mx-auto h-dvh'>
                <div className='w-3/7 max-lg:hidden'>
                    <h1 className='text-white font-semibold'>Welcome Back!</h1>
                    <p className='text-white text-4xl'>Please Enter Username
                        & Password</p>
                </div>
                <div className='w-4/7 px-16 sm:px-28 max-lg:w-full'>
                    <h1 className='text-white font-semibold text-6xl! text-center mb-5 min-lg:hidden'>Welcom Back!</h1>

                    {/* login form */}
                    {step === 'login' && (
                        <Form onSubmit={handleLogin} className='rounded-custom px-10 md:px-28 py-14 drop-shadow-2xl drop-shadow-black/25 space-y-6 bg-(--accent-light)/34'>

                            {error && <Alert className='mb-10! text-small' key="danger" variant="danger">
                                Login Failed : {error}
                            </Alert>
                            }


                            <Form.Group className="" controlId="formBasicEmail">
                                <Form.Label>Username</Form.Label>
                                <Form.Control type="email" placeholder="Enter email" name='email' value={form.email} onChange={handleChange} required />
                                {/* <Form.Text className="text-muted">
                                We'll never share your email with anyone else.
                            </Form.Text> */}
                            </Form.Group>

                            <Form.Group className="" controlId="formBasicPassword">
                                <Form.Label>Password</Form.Label>
                                <Form.Control type="password" placeholder="Password" name='password' value={form.password} onChange={handleChange} required />
                            </Form.Group>

                            <NavLink to="" className="block text-end">Forgot your password ?</NavLink>

                            {/* <Form.Group className="mb-3" controlId="formBasicCheckbox">
                            <Form.Check type="checkbox" label="Check me out" />
                        </Form.Group> */}
                            <Button className='main-btn mt-4 w-full py-2.5! bg-bg-dark-blue! disabled:opacity-70' disabled={loading} type="submit">
                                {loading ? "Signing in..." : "Login"}
                            </Button>

                            {/* <button className='mt-5 mx-auto block group'><IoFingerPrint className='fill-(--bg-dark-blue) text-7xl group-hover:text-[5rem] ' /></button>
                            <NavLink to="/signup" className="block text-center mt-3">Don't have an account? <span className='text-(--text-primary) font-medium'>Sign Up</span></NavLink> */}
                        </Form>
                    )}

                    {/* OTP form */}
                    {step === '2fa' && (
                        <Form onSubmit={handleVerifyCode} className='flex flex-col gap-28 items-center rounded-custom px-10 md:px-28 py-14 drop-shadow-2xl drop-shadow-black/25 space-y-6 bg-(--accent-light)/34'>
                            {error && <Alert className='mb-10! text-small' key="danger" variant="danger">
                                Login Failed : {error}
                            </Alert>
                            }
                            
                            <div className="countdown w-full text-normal flex items-center gap-3 justify-center">
                                <LuAlarmClock size={20} /> The code is valid for : {formatTime(countdown)}
                            </div>

                            <div className="flex flex-col items-center gap-3 mt-6">
                                <label className="w-full! text-center text-lg font-medium text-gray-700 dark:text-gray-300">
                                    Enter your 6-digit PIN
                                </label>
                                <OtpInput
                                    value={otp}
                                    name="pin"
                                    onChange={setOtp}
                                    className="rounded-2xl"
                                    inputStyle="w-24! h-14! text-text-primary! text-center text-normal! font-semibold rounded-2xl border-2  bg-bg-grey!
                                            focus:border-accent-primary 
                                            hover:border-accent-secondary
                                            transition-all duration-200"
                                    numInputs={6}
                                    renderSeparator={<span className='m-2 text-normal text-accent-light'>-</span>}
                                    renderInput={(props) => <input {...props} />}
                                />
                            </div>

                            <div className='flex w-full justify-between'>


                                <button
                                    type="button"
                                    onClick={handleResendCode}
                                    disabled={!resendAvailable || loading2}
                                    className="text-(--text-primary) font-medium text-normal! disabled:opacity-50"
                                >
                                    {loading2 ? 'Resending code ...' : 'Resend Code'}
                                </button>

                                <button className='main-btn px-16! py-2.5! bg-bg-dark-blue! disabled:opacity-70' type="submit" disabled={loading}>
                                    {loading ? 'Verifying...' : 'Verify'}
                                </button>

                                <button
                                    type="button"
                                    onClick={() => setStep('login')}
                                    className="text-(--text-primary) font-medium text-normal!"
                                >
                                    Back to login
                                </button>
                            </div>

                            {/* {step === 'success' && (
                                <div className="success-message">
                                    <h2>✅ تم تسجيل الدخول بنجاح</h2>
                                    <p>جاري توجيهك إلى لوحة التحكم...</p>
                                </div>
                            )} */}
                        </Form>
                    )}

                </div>
            </div>
        </div>
    )
}

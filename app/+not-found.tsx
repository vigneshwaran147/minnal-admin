import { Redirect } from 'expo-router';
// When the app runs from a local .html file the URL path is not "/", so send it home.
export default function NotFound() { return <Redirect href="/" />; }

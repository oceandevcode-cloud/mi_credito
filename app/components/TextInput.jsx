export default function TextInput({ label, ...props }) {
  return <label>{label}<input {...props} /></label>;
}

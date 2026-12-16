Blog list frontend
1. App creates an empty container
```
const blogFormRef = useRef()
```
This is an object, `{ current: undefined }`. React keeps the same object across re-renders, and changing current doesn't trigger a re-render.

2. App hands it to Togglable
```
<Togglable buttonLabel="create new blog" ref={blogFormRef}>
```
In React 19, `ref` arrives as a normal prop, so `Togglable` reads it as `props.ref`.

3. Togglable fills the container
```
useImperativeHandle(props.ref, () => {
  return { toggleVisibility }
})
```
This tells React to put `{ toggleVisibility }` in the ref's current. After `Togglable` renders, `blogFormRef` looks like this:
```
{ current: { toggleVisibility: <function> } }
```
So in `handleCreate` in `App`, this line runs the function inside Togglable, which flips visible and hides the form:
```
blogFormRef.current.toggleVisibility()
```
App can only use what Togglable chooses to return there. It still can't touch visible or setVisible directly.

## ESlint
See the errors and fix automatically:
```
npm run lint
npm run lint -- --fix
```

## Run the tests
```
npm test
```
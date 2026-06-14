const cl = console.log;

const BASE_URL = `https://jsonplaceholder.typicode.com`

const POST_URL = `${BASE_URL}/posts`

const postForm = document.getElementById('postForm')
const titleControl = document.getElementById('title')
const bodyControl = document.getElementById('body')
const userIdControl = document.getElementById('userId')
const addPostBtn = document.getElementById('addPostBtn')
const updatePostBtn = document.getElementById('updatePostBtn')
const spinner = document.getElementById('spinner')

let postsArr = []

function snackbar (msg, icon) {
    Swal.fire({
        title: msg,
        icon: icon,
        timer: 3000
    })
}

function createPostCards(arr) {

    const postContainer = document.getElementById('postContainer')

    let result = ''

    arr.forEach(post => {

        result += `
            <div class="col-md-3 mb-3" id="${post.id}">

                <div class="card post-card h-100">

                    <div class="card-header">
                        <h3>
                           ${post.title}
                        </h3>
                    </div>

                    <div class="card-body">
                        <p>
                            ${post.body}
                        </p>
                    </div>

                    <div class="card-footer d-flex justify-content-between">

                        <button
                            onclick="onEdit(${post.id})"
                            class="btn btn-sm btn-outline-info"
                        >
                            Edit
                        </button>

                        <button
                            onclick="onRemove(${post.id})"
                            class="btn btn-sm btn-outline-danger"
                        >
                            Remove
                        </button>

                    </div>

                </div>

            </div>
        `
    })

    postContainer.innerHTML = result
}


function makeApiCall (method, api_url, body = null) {
    spinner.classList.remove('d-none')

    return new Promise((resolve, reject) => {
        let xhr = new XMLHttpRequest()

        xhr.open(method, api_url, true)

        xhr.setRequestHeader('Content-Type', 'application/json; charset=UTF-8')

        xhr.send(body ? JSON.stringify(body) : null)

        xhr.onload = function () {
            if (xhr.status >= 200 && xhr.status <= 299) {
                let res = JSON.parse(xhr.response)
                resolve(res)
            } else {
                reject('Something went wrong')
            }
        }

        xhr.onerror = function () {
            reject('Something went wrong')
        }
    })
}


function fetchPosts () {
    makeApiCall('GET', POST_URL)
        .then(data => {
            postsArr = data.reverse()
            createPostCards(postsArr)
        })
        .catch(err => {
            snackbar(err, 'error')
        })
        .finally(() => {
            spinner.classList.add('d-none')
        })
}


function createSingleCard (obj) {
    let col = document.createElement('div')
    col.className = `col-md-3 mb-3`
    col.id = obj.id

    col.innerHTML = `
        <div class="card post-card h-100">

            <div class="card-header">
                <h3>
                    ${obj.title}
                </h3>
            </div>

            <div class="card-body">
                <p>
                    ${obj.body}
                </p>
            </div>

            <div class="card-footer d-flex justify-content-between">

                <button
                    onclick="onEdit(${obj.id})"
                    class="btn btn-sm btn-outline-info"
                >
                    Edit
                </button>

                <button
                    onclick="onRemove(${obj.id})"
                    class="btn btn-sm btn-outline-danger"
                >
                    Remove
                </button>

            </div>

        </div>
    `

    const postContainer = document.getElementById('postContainer')
    postContainer.prepend(col)

    snackbar(
        `New Card with id ${obj.id} created successfully !!!`,
        'success'
    )
}


fetchPosts()


function onRemove (id) {

    let REMOVE_ID = id
    let REMOVE_URL = `${POST_URL}/${REMOVE_ID}`

    Swal.fire({
        title: "Are you sure?",
        text: "Do you want to remove this post?",
        icon: "warning",
        showCancelButton: true,
        confirmButtonText: "Yes, delete it!"
    }).then((result) => {

        if (result.isConfirmed) {

            makeApiCall("DELETE", REMOVE_URL)
                .then(() => {

                    document.getElementById(REMOVE_ID).remove()

                    snackbar(
                        `Post with id ${REMOVE_ID} removed successfully !!!`,
                        'success'
                    )

                })
                .catch(err => {
                    snackbar(err, 'error')
                })
                .finally(() => {
                    spinner.classList.add('d-none')
                })
        }
    })
}


function onPostSubmit(eve) {
    eve.preventDefault()

    if(
        titleControl.value.trim() === '' ||
        bodyControl.value.trim() === '' ||
        userIdControl.value.trim() === ''
    ){
        snackbar('All fields are required !!!', 'error')
        return
    }
    
    let NEW_POST = {
        title : titleControl.value,
        body : bodyControl.value,
        userId : userIdControl.value,
    }

    makeApiCall("POST", POST_URL, NEW_POST)
       .then(res => {
            cl(res)

            NEW_POST.id = res.id

            postsArr.push(NEW_POST)

            createSingleCard(NEW_POST)

            postForm.reset()
       })
       .catch(err => {
            snackbar(err, 'error')
       })
       .finally(() => {
            spinner.classList.add('d-none')
       })

}


function onEdit(id){
    let EDIT_ID = id

    localStorage.setItem('EDIT_ID', EDIT_ID)

    let EDIT_URL = `${BASE_URL}/posts/${EDIT_ID}`

    makeApiCall("GET", EDIT_URL)
        .then(res => {
            titleControl.value = res.title
            bodyControl.value = res.body
            userIdControl.value = res.userId

            addPostBtn.classList.add('d-none')
            updatePostBtn.classList.remove('d-none')
        })
        .catch(err => {
            snackbar(err, 'error')
        })
        .finally(() => {
            spinner.classList.add('d-none')
        })
}


function onUpdate() {

    if(
        titleControl.value.trim() === '' ||
        bodyControl.value.trim() === '' ||
        userIdControl.value.trim() === ''
    ){
        snackbar('All fields are required !!!', 'error')
        return
    }

    let UPDATE_ID = localStorage.getItem('EDIT_ID')
    let UPDATE_URL = `${BASE_URL}/posts/${UPDATE_ID}`

    let UPDATED_OBJ = {
        title: titleControl.value,
        body: bodyControl.value,
        userId: userIdControl.value,
        id: UPDATE_ID
    }

    makeApiCall('PATCH', UPDATE_URL, UPDATED_OBJ)
        .then(res => {
            postForm.reset()

            let col = document.getElementById(UPDATE_ID)

            let h3 = col.querySelector('.card-header h3')
            let p = col.querySelector('.card-body p')

            h3.innerHTML = UPDATED_OBJ.title
            p.innerHTML = UPDATED_OBJ.body
            
            addPostBtn.classList.remove('d-none')
            updatePostBtn.classList.add('d-none')

            localStorage.removeItem('EDIT_ID')

            snackbar('Post Updated Successfully !!!', 'success')
        })
        .catch(err => {
            snackbar(err, 'error')
        })
        .finally(() => {
            spinner.classList.add('d-none')
        })
}

postForm.addEventListener('submit', onPostSubmit)
updatePostBtn.addEventListener('click', onUpdate)
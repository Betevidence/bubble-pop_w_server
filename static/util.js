function debug_preview_death_animations(){
    for(let value of death_animations.values()){
        console.log(value[0][8].toDataURL())
    }
}

function debug_spawn_ball(x,y){
    let ball = new Ball()
    ball.id = gameData.ball_id_counter++;
    ball.x = x;
    ball.y = y;
    ball.color = Colors.GREEN.value;
    ball.update_center()
    ball.element = ball.create_element(["ball"])
    document.body.appendChild(ball.element)
    gameData.ballsDict.set(ball.id,ball)
}

/**
 * Creates elements to show from where the center coordinates are computed for the objects.
 * @param {*} object1
 * @param {*} object2
 */
function debug_visualize_centers(object1,object2){
    let element1 = get_center_element(object1)
    let element2 = get_center_element(object2)
    setTimeout(() => {
        element1.remove()
        element2.remove()
    }, DEBUG_SHOW_CENTERS_TIMEOUT);

    function get_center_element(object){
        let element = document.createElement("div")
        element.classList.add("show-center")
        element.style.left = object.center_x - 5 +  "px"
        element.style.top = object.center_y - 5 + "px"
        element.style.zIndex = 999
        document.body.appendChild(element)

        return element
    }
}